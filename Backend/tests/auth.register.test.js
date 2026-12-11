import assert from 'node:assert/strict';
import test from 'node:test';

import bcrypt from 'bcryptjs';

import pool from '../src/config/db.js';
import { registerUser } from '../src/services/auth.service.js';
import authRoutes from '../src/routes/auth.route.js';
import { validateRequest } from '../src/utils/helper.js';
import { registerValidation } from '../src/validators/register.validation.js';

test('registerUser inserts a hashed user and returns public fields', async (t) => {
  const originalExecute = pool.execute;
  let query;
  let values;

  pool.execute = async (sql, params) => {
    query = sql;
    values = params;
    return [{ insertId: 42 }];
  };

  t.after(() => {
    pool.execute = originalExecute;
  });

  const user = await registerUser({
    name: '  Test User ',
    email: ' TEST@example.com ',
    password: 'secret123'
  });

  assert.equal(query, 'INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)');
  assert.equal(values[0], 'Test User');
  assert.equal(values[1], 'test@example.com');
  assert.equal(values[3], 'user');
  assert.equal(await bcrypt.compare('secret123', values[2]), true);
  assert.deepEqual(user, {
    id: 42,
    name: 'Test User',
    email: 'test@example.com',
    role: 'user'
  });
});

test('registerUser rejects incomplete registration data', async () => {
  await assert.rejects(
    registerUser({ name: 'Test User', email: '', password: 'secret123' }),
    (error) => error.code === 'VALIDATION_ERROR'
  );
});

test('auth routes expose POST /register', () => {
  const route = authRoutes.stack.find(
    (layer) => layer.route?.path === '/register' && layer.route.methods.post
  );

  assert.ok(route);
});

test('register validation normalizes and strips unknown fields', async () => {
  const middleware = validateRequest(registerValidation);
  const req = {
    body: {
      name: '  Test User ',
      email: ' TEST@example.com ',
      password: 'Secret123',
      role: 'admin'
    }
  };
  let nextCalled = false;

  await middleware(req, {}, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.deepEqual(req.body, {
    name: 'Test User',
    email: 'test@example.com',
    password: 'Secret123'
  });
});

test('register validation returns field errors for invalid input', async () => {
  const middleware = validateRequest(registerValidation);
  const req = { body: { name: '', email: 'invalid', password: 'weak' } };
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
  assert.equal(
    new Set(responseBody.errors.map(({ field }) => field)).size,
    3
  );
});