import assert from 'node:assert/strict';
import test from 'node:test';

import jwt from 'jsonwebtoken';

import { logout } from '../src/controllers/auth.controller.js';
import authRoutes from '../src/routes/auth.route.js';
import { logoutUser } from '../src/services/auth.service.js';

test('logoutUser returns a success message', () => {
  assert.deepEqual(logoutUser(), {
    message: 'Logout successful.'
  });
});

test('logout controller clears the auth cookie', () => {
  let cookieName;
  let cookieOptions;
  let statusCode;
  let responseBody;

  logout(
    {},
    {
      clearCookie(name, options) {
        cookieName = name;
        cookieOptions = options;
        return this;
      },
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

  assert.equal(cookieName, 'auth_token');
  assert.equal(cookieOptions.httpOnly, true);
  assert.equal(cookieOptions.sameSite, 'strict');
  assert.equal(statusCode, 200);
  assert.equal(responseBody.message, 'Logout successful.');
});

test('auth routes expose protected POST /logout', () => {
  const route = authRoutes.stack.find(
    (layer) =>
      layer.route?.path === '/logout' &&
      layer.route.methods.post
  );

  assert.ok(route);
  assert.equal(route.route.stack.length, 2);
});

test('logout route authentication accepts a valid auth cookie', (t) => {
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-jwt-secret';
  const token = jwt.sign(
    { id: 7, email: 'test@gmail.com', role: 'user' },
    'test-jwt-secret'
  );
  const route = authRoutes.stack.find(
    (layer) =>
      layer.route?.path === '/logout' &&
      layer.route.methods.post
  );
  const authenticate = route.route.stack[0].handle;
  let nextCalled = false;

  t.after(() => {
    process.env.JWT_SECRET = originalSecret;
  });

  authenticate(
    { headers: { cookie: `auth_token=${token}` } },
    {},
    () => {
      nextCalled = true;
    }
  );

  assert.equal(nextCalled, true);
});
