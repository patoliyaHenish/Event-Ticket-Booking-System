import assert from 'node:assert/strict';
import test from 'node:test';

import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

import pool from '../src/config/db.js';
import {
  changePassword,
  getProfile
} from '../src/controllers/profile.controller.js';
import {
  changeUserPassword,
  getUserProfile
} from '../src/services/profile.service.js';
import profileRoutes from '../src/routes/profile.route.js';
import { authenticate } from '../src/middleware/authenticate.middleware.js';
import { validateRequest } from '../src/utils/helper.js';
import { changePasswordValidation } from '../src/validators/change-password.validation.js';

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

test('authenticate verifies the auth cookie', (t) => {
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-jwt-secret';
  const token = jwt.sign(
    { id: 7, email: 'test@gmail.com', role: 'user' },
    'test-jwt-secret'
  );
  let nextCalled = false;
  const req = {
    headers: {
      cookie: `auth_token=${token}`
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

test('changeUserPassword verifies the current password and updates it', async (t) => {
  const originalExecute = pool.execute;
  const currentHash = await bcrypt.hash('Test@123', 10);
  const queries = [];

  pool.execute = async (sql, values) => {
    queries.push({ sql, values });

    if (sql.startsWith('SELECT password')) {
      return [[{ password: currentHash }]];
    }

    return [{ affectedRows: 1 }];
  };

  t.after(() => {
    pool.execute = originalExecute;
  });

  const result = await changeUserPassword(
    7,
    'Test@123',
    'NewPassword1'
  );

  assert.equal(result.message, 'Password changed successfully.');
  assert.equal(queries.length, 2);
  assert.equal(queries[1].sql, 'UPDATE users SET password = ? WHERE id = ?');
  assert.equal(queries[1].values[1], 7);
  assert.equal(
    await bcrypt.compare('NewPassword1', queries[1].values[0]),
    true
  );
});

test('changePassword controller returns 400 for incorrect current password', async (t) => {
  const originalExecute = pool.execute;
  const currentHash = await bcrypt.hash('Test@123', 10);

  pool.execute = async () => [[{ password: currentHash }]];

  t.after(() => {
    pool.execute = originalExecute;
  });

  let statusCode;
  let responseBody;

  await changePassword(
    {
      user: { id: 7 },
      body: {
        currentPassword: 'WrongPassword1',
        newPassword: 'NewPassword1'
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

  assert.equal(statusCode, 400);
  assert.equal(responseBody.message, 'Current password is incorrect.');
});

test('profile route exposes authenticated PUT /change-password', () => {
  const route = profileRoutes.stack.find(
    (layer) =>
      layer.route?.path === '/change-password' &&
      layer.route.methods.put
  );

  assert.ok(route);
  assert.equal(route.route.stack.length, 3);
});

test('change password validation rejects weak and matching passwords', async () => {
  const middleware = validateRequest(changePasswordValidation);
  const req = {
    body: {
      currentPassword: 'Test@123',
      newPassword: 'Test@123'
    }
  };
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
  assert.equal(responseBody.errors.length, 1);
  assert.equal(responseBody.errors[0].field, 'newPassword');
});
