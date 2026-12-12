import assert from 'node:assert/strict';
import { existsSync, unlinkSync } from 'node:fs';
import path from 'node:path';
import test from 'node:test';

import express from 'express';
import jwt from 'jsonwebtoken';

import pool from '../../src/config/db.js';
import { uploadsDir } from '../../src/middleware/upload.middleware.js';
import eventRoutes from '../../src/routes/event.route.js';

const futureDate = new Date(Date.now() + 86400000);
const eventRecord = {
  id: 12,
  event_code: 'EVT-001',
  name: 'Tech Meetup',
  venue: 'Convention Hall',
  category: 'Technology',
  event_date: futureDate,
  ticket_price: 25,
  seats_available: 100,
  created_at: futureDate,
  updated_at: futureDate
};

const startServer = async () => {
  const app = express();
  app.use(express.json());
  app.use('/api/events', eventRoutes);

  const server = await new Promise((resolve) => {
    const listeningServer = app.listen(0, '127.0.0.1', () =>
      resolve(listeningServer)
    );
  });

  const address = server.address();
  return {
    server,
    baseUrl: `http://127.0.0.1:${address.port}`
  };
};

const authCookie = (role) => {
  const token = jwt.sign(
    { id: 7, email: 'test@gmail.com', role },
    process.env.JWT_SECRET
  );

  return `auth_token=${token}`;
};

test('GET /api/events returns upcoming events with pagination', async (t) => {
  const originalExecute = pool.execute;
  const queries = [];
  pool.execute = async (sql, values) => {
    queries.push({ sql, values });
    if (sql.includes('COUNT(*)')) {
      return [[{ total: 1 }]];
    }

    return [[eventRecord]];
  };
  const { server, baseUrl } = await startServer();

  t.after(async () => {
    pool.execute = originalExecute;
    await new Promise((resolve) => server.close(resolve));
  });

  const response = await fetch(
    `${baseUrl}/api/events?search=Tech&page=1&limit=10`
  );
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.events.length, 1);
  assert.equal(body.pagination.total, 1);
  assert.equal(body.pagination.totalPages, 1);
  assert.equal(
    queries.some(({ sql }) => sql.includes('event_code LIKE ?')),
    true
  );
  assert.equal(
    queries.some(({ values }) => values?.includes('%Tech%')),
    true
  );
});

test('GET /api/events/:id is public', async (t) => {
  const originalExecute = pool.execute;
  pool.execute = async () => [[eventRecord]];
  const { server, baseUrl } = await startServer();

  t.after(async () => {
    pool.execute = originalExecute;
    await new Promise((resolve) => server.close(resolve));
  });

  const response = await fetch(`${baseUrl}/api/events/12`);
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.event.event_code, 'EVT-001');
});

test('admin GET /api/events/next-code returns the next available code', async (t) => {
  const originalExecute = pool.execute;
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-jwt-secret';
  pool.execute = async () => [[
    { event_code: 'EV1' },
    { event_code: 'EV2' }
  ]];
  const { server, baseUrl } = await startServer();

  t.after(async () => {
    pool.execute = originalExecute;
    process.env.JWT_SECRET = originalSecret;
    await new Promise((resolve) => server.close(resolve));
  });

  const response = await fetch(`${baseUrl}/api/events/next-code`, {
    headers: { cookie: authCookie('admin') }
  });
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.event_code, 'EV3');
});

test('admin event create requires authentication and admin role', async (t) => {
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-jwt-secret';
  const { server, baseUrl } = await startServer();
  const requestBody = {
    event_code: 'EVT-001',
    name: 'Tech Meetup',
    venue: 'Convention Hall',
    category: 'Technology',
    event_date: futureDate.toISOString(),
    ticket_price: 25,
    seats_available: 100
  };

  t.after(async () => {
    process.env.JWT_SECRET = originalSecret;
    await new Promise((resolve) => server.close(resolve));
  });

  const unauthenticated = await fetch(`${baseUrl}/api/events`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(requestBody)
  });
  assert.equal(unauthenticated.status, 401);

  const normalUser = await fetch(`${baseUrl}/api/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      cookie: authCookie('user')
    },
    body: JSON.stringify(requestBody)
  });
  assert.equal(normalUser.status, 403);
});

test('admin POST /api/events creates an event', async (t) => {
  const originalExecute = pool.execute;
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-jwt-secret';

  pool.execute = async (sql) => {
    if (sql.startsWith('INSERT')) {
      return [{ insertId: 12 }];
    }

    return [[eventRecord]];
  };

  const { server, baseUrl } = await startServer();

  t.after(async () => {
    pool.execute = originalExecute;
    process.env.JWT_SECRET = originalSecret;
    await new Promise((resolve) => server.close(resolve));
  });

  const response = await fetch(`${baseUrl}/api/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      cookie: authCookie('admin')
    },
    body: JSON.stringify({
      event_code: 'EVT-001',
      name: 'Tech Meetup',
      venue: 'Convention Hall',
      category: 'Technology',
      event_date: futureDate.toISOString(),
      ticket_price: 25,
      seats_available: 100
    })
  });
  const body = await response.json();

  assert.equal(response.status, 201);
  assert.equal(body.event.event_code, 'EVT-001');
});

test('admin POST /api/events uploads an event image', async (t) => {
  const originalExecute = pool.execute;
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-jwt-secret';
  let uploadedImageUrl;

  pool.execute = async (sql, values) => {
    if (sql.startsWith('INSERT')) {
      uploadedImageUrl = values[7];
      return [{ insertId: 12 }];
    }

    return [[eventRecord]];
  };

  const { server, baseUrl } = await startServer();

  t.after(async () => {
    pool.execute = originalExecute;
    process.env.JWT_SECRET = originalSecret;
    await new Promise((resolve) => server.close(resolve));

    if (uploadedImageUrl) {
      const uploadPath = path.join(
        uploadsDir,
        path.basename(uploadedImageUrl)
      );
      if (existsSync(uploadPath)) {
        unlinkSync(uploadPath);
      }
    }
  });

  const form = new FormData();
  form.append('event_code', 'EVT-001');
  form.append('name', 'Tech Meetup');
  form.append('venue', 'Convention Hall');
  form.append('category', 'Technology');
  form.append('event_date', futureDate.toISOString());
  form.append('ticket_price', '25');
  form.append('seats_available', '100');
  form.append(
    'image',
    new Blob(['event-image'], { type: 'image/png' }),
    'event.png'
  );

  const response = await fetch(`${baseUrl}/api/events`, {
    method: 'POST',
    headers: { cookie: authCookie('admin') },
    body: form
  });

  assert.equal(response.status, 201);
  assert.match(uploadedImageUrl, /^\/uploads\/.+\.png$/);
});

test('admin PATCH /api/events/:id/seats adds available seats', async (t) => {
  const originalExecute = pool.execute;
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-jwt-secret';
  let findCalls = 0;

  pool.execute = async (sql) => {
    if (sql.startsWith('UPDATE events SET seats_available')) {
      return [{ affectedRows: 1 }];
    }

    findCalls += 1;
    return [[{
      ...eventRecord,
      seats_available: findCalls === 1 ? 100 : 150
    }]];
  };

  const { server, baseUrl } = await startServer();

  t.after(async () => {
    pool.execute = originalExecute;
    process.env.JWT_SECRET = originalSecret;
    await new Promise((resolve) => server.close(resolve));
  });

  const response = await fetch(`${baseUrl}/api/events/12/seats`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      cookie: authCookie('admin')
    },
    body: JSON.stringify({ seats: 50 })
  });
  const body = await response.json();

  assert.equal(response.status, 200);
  assert.equal(body.event.seats_available, 150);
});

test('admin PUT /api/events/:id updates an event', async (t) => {
  const originalExecute = pool.execute;
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-jwt-secret';
  let updateCalled = false;

  pool.execute = async (sql) => {
    if (sql.startsWith('UPDATE events SET event_code')) {
      updateCalled = true;
      return [{ affectedRows: 1 }];
    }

    if (sql.startsWith('SELECT COALESCE')) {
      return [[{ booked: 20 }]];
    }

    return [[eventRecord]];
  };

  const { server, baseUrl } = await startServer();

  t.after(async () => {
    pool.execute = originalExecute;
    process.env.JWT_SECRET = originalSecret;
    await new Promise((resolve) => server.close(resolve));
  });

  const response = await fetch(`${baseUrl}/api/events/12`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      cookie: authCookie('admin')
    },
    body: JSON.stringify({
      event_code: 'EVT-001',
      name: 'Tech Meetup Updated',
      venue: 'Convention Hall',
      category: 'Technology',
      event_date: futureDate.toISOString(),
      ticket_price: 30,
      seats_available: 100
    })
  });

  assert.equal(response.status, 200);
  assert.equal(updateCalled, true);
});

test('admin DELETE /api/events/:id rejects events with bookings', async (t) => {
  const originalExecute = pool.execute;
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-jwt-secret';

  pool.execute = async (sql) => {
    if (sql.includes('COUNT(*) AS count')) {
      return [[{ count: 2 }]];
    }

    return [[eventRecord]];
  };

  const { server, baseUrl } = await startServer();

  t.after(async () => {
    pool.execute = originalExecute;
    process.env.JWT_SECRET = originalSecret;
    await new Promise((resolve) => server.close(resolve));
  });

  const response = await fetch(`${baseUrl}/api/events/12`, {
    method: 'DELETE',
    headers: {
      cookie: authCookie('admin')
    }
  });
  const body = await response.json();

  assert.equal(response.status, 409);
  assert.equal(body.message, 'Event cannot be deleted because bookings exist.');
});

test('public event query rejects invalid pagination', async (t) => {
  const { server, baseUrl } = await startServer();

  t.after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  const response = await fetch(`${baseUrl}/api/events?page=0&limit=0`);
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.message, 'Validation failed.');
});

test('admin create rejects past event dates and negative values', async (t) => {
  const originalSecret = process.env.JWT_SECRET;
  process.env.JWT_SECRET = 'test-jwt-secret';
  const { server, baseUrl } = await startServer();

  t.after(async () => {
    process.env.JWT_SECRET = originalSecret;
    await new Promise((resolve) => server.close(resolve));
  });

  const response = await fetch(`${baseUrl}/api/events`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      cookie: authCookie('admin')
    },
    body: JSON.stringify({
      event_code: 'EVT-001',
      name: 'Tech Meetup',
      venue: 'Convention Hall',
      category: 'Technology',
      event_date: new Date(Date.now() - 86400000).toISOString(),
      ticket_price: -1,
      seats_available: -1
    })
  });
  const body = await response.json();

  assert.equal(response.status, 400);
  assert.equal(body.message, 'Validation failed.');
});
