import assert from 'node:assert/strict';
import test from 'node:test';

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import pool from '../src/config/db.js';
import { login } from '../src/controllers/auth.controller.js';
import { loginUser } from '../src/services/auth.service.js';
import authRoutes from '../src/routes/auth.route.js';
import { validateRequest } from '../src/utils/helper.js';
import { loginValidation } from '../src/validators/login.validation.js';

test('loginUser verifies credentials and returns a token', async (t) => {
  const originalExecute = pool.execute;
  const originalSecret = process.env.JWT_SECRET;
  const passwordHash = await bcrypt.hash('Test@123', 10);

  process.env.JWT_SECRET = 'test-jwt-secret';
  pool.execute = async (sql, values) => {
    assert.equal(
      sql,
      'SELECT id, name, email, password, role FROM users WHERE email = ? LIMIT 1'
    );
    assert.deepEqual(values, ['test@gmail.com']);

    return [[{
      id: 7,
      name: 'Test User',
      email: 'test@gmail.com',
      password: passwordHash,
      role: 'user'
    }]];
  };

  t.after(() => {
    pool.execute = originalExecute;
    process.env.JWT_SECRET = originalSecret;
  });

  const result = await loginUser({
    email: ' test@gmail.com ',
    password: 'Test@123'
  });

  assert.deepEqual(result.user, {
    id: 7,
    name: 'Test User',
    email: 'test@gmail.com',
    role: 'user'
  });
  assert.equal(
    jwt.verify(result.token, 'test-jwt-secret').id,
    7
  );
});

test('loginUser rejects invalid credentials', async (t) => {
  const originalExecute = pool.execute;
  const passwordHash = await bcrypt.hash('Test@123', 10);

  pool.execute = async () => [[{
    id: 7,
    name: 'Test User',
    email: 'test@gmail.com',
    password: passwordHash,
    role: 'user'
  }]];

  t.after(() => {
    pool.execute = originalExecute;
  });

  await assert.rejects(
    loginUser({
      email: 'test@gmail.com',
      password: 'WrongPassword1'
    }),
    (error) => error.code === 'INVALID_CREDENTIALS'
  );
});

test('login controller returns 401 for invalid credentials', async (t) => {
  const originalExecute = pool.execute;
  const passwordHash = await bcrypt.hash('Test@123', 10);

  pool.execute = async () => [[{
    id: 7,
    name: 'Test User',
    email: 'test@gmail.com',
    password: passwordHash,
    role: 'user'
  }]];

  t.after(() => {
    pool.execute = originalExecute;
  });

  let statusCode;
  let responseBody;

  await login(
    {
      body: {
        email: 'test@gmail.com',
        password: 'WrongPassword1'
      }
    },
    {
      status(code) {
        statusCode = code;
        return this;
      },
      json(body) {
        responseBody = body;
        return this;
      }
    },
    () => assert.fail('next should not be called')
  );

  assert.equal(statusCode, 401);
  assert.equal(responseBody.message, 'Invalid email or password.');
});

test('login controller sets an HTTP-only auth cookie', async (t) => {
  const originalExecute = pool.execute;
  const originalSecret = process.env.JWT_SECRET;
  const passwordHash = await bcrypt.hash('Test@123', 10);

  process.env.JWT_SECRET = 'test-jwt-secret';
  pool.execute = async () => [[{
    id: 7,
    name: 'Test User',
    email: 'test@gmail.com',
    password: passwordHash,
    role: 'user'
  }]];

  t.after(() => {
    pool.execute = originalExecute;
    process.env.JWT_SECRET = originalSecret;
  });

  let cookieName;
  let cookieValue;
  let cookieOptions;
  let responseBody;

  await login(
    {
      body: {
        email: 'test@gmail.com',
        password: 'Test@123'
      }
    },
    {
      cookie(name, value, options) {
        cookieName = name;
        cookieValue = value;
        cookieOptions = options;
        return this;
      },
      status() {
        return this;
      },
      json(body) {
        responseBody = body;
        return this;
      }
    },
    () => assert.fail('next should not be called')
  );

  assert.equal(cookieName, 'auth_token');
  assert.equal(jwt.verify(cookieValue, 'test-jwt-secret').id, 7);
  assert.equal(cookieOptions.httpOnly, true);
  assert.equal(cookieOptions.sameSite, 'strict');
  assert.equal(responseBody.token, undefined);
});

test('auth routes expose POST /login', () => {
  const route = authRoutes.stack.find(
    (layer) => layer.route?.path === '/login' && layer.route.methods.post
  );

  assert.ok(route);
});

test('login validation normalizes input and strips unknown fields', async () => {
  const middleware = validateRequest(loginValidation);
  const req = {
    body: {
      email: ' test@gmail.com ',
      password: 'Test@123',
      role: 'admin'
    }
  };
  let nextCalled = false;

  await middleware(req, {}, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.deepEqual(req.body, {
    email: 'test@gmail.com',
    password: 'Test@123'
  });
});

test('login validation returns field errors', async () => {
  const middleware = validateRequest(loginValidation);
  const req = { body: { email: 'invalid', password: '' } };
  let statusCode;
  let responseBody;

  await middleware(
    req,
    {
      status(code) {
        statusCode = code;
        return this;
      },
      json(body) {
        responseBody = body;
        return this;
      }
    },
    () => assert.fail('next should not be called')
  );

  assert.equal(statusCode, 400);
  assert.equal(responseBody.message, 'Validation failed.');
  assert.equal(responseBody.errors.length, 2);
});
