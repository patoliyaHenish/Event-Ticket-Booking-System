import assert from 'node:assert/strict';
import test from 'node:test';

import jwt from 'jsonwebtoken';

import pool from '../src/config/db.js';
import { getProfile } from '../src/controllers/profile.controller.js';
import { getUserProfile } from '../src/services/profile.service.js';
import profileRoutes from '../src/routes/profile.route.js';
import { authenticate } from '../src/middleware/authenticate.middleware.js';

test('getUserProfile returns public profile fields', async (t) => {
  const originalExecute = pool.execute;

  pool.execute = async (sql, values) => {
    assert.equal(
      sql,
      'SELECT id, name, email, role FROM users WHERE id = ? LIMIT 1'
    );
    assert.deepEqual(values, [7]);

    return [[{
      id: 7,
      name: 'Test User',
      email: 'test@gmail.com',
      role: 'user'
    }]];
  };

  t.after(() => {
    pool.execute = originalExecute;
  });

  assert.deepEqual(await getUserProfile(7), {
    id: 7,
    name: 'Test User',
    email: 'test@gmail.com',
    role: 'user'
  });
});

test('getProfile controller returns profile data', async (t) => {
  const originalExecute = pool.execute;

  pool.execute = async () => [[{
    id: 7,
    name: 'Test User',
    email: 'test@gmail.com',
    role: 'user'
  }]];

  t.after(() => {
    pool.execute = originalExecute;
  });

  let statusCode;
  let responseBody;

  await getProfile(
    { user: { id: 7 } },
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

  assert.equal(statusCode, 200);
  assert.equal(responseBody.profile.email, 'test@gmail.com');
});

test('profile route exposes authenticated GET /', () => {
  const route = profileRoutes.stack.find(
    (layer) => layer.route?.path === '/' && layer.route.methods.get
  );

  assert.ok(route);
  assert.equal(route.route.stack.length, 2);
});

test('authenticate verifies a bearer token', (t) => {
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-jwt-secret';
  const token = jwt.sign(
    { id: 7, email: 'test@gmail.com', role: 'user' },
    'test-jwt-secret'
  );
  let nextCalled = false;
  const req = {
    headers: {
      authorization: `Bearer ${token}`
    }
  };

  t.after(() => {
    process.env.JWT_SECRET = originalSecret;
  });

  authenticate(req, {}, () => {
    nextCalled = true;
  });

  assert.equal(nextCalled, true);
  assert.equal(req.user.id, 7);
});
