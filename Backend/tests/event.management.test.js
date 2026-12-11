import assert from 'node:assert/strict';
import test from 'node:test';

import pool from '../src/config/db.js';
import {
  createEvent,
  deleteEvent,
  getEventById,
  getEvents,
  updateEvent
} from '../src/services/event.service.js';
import eventRoutes from '../src/routes/event.route.js';
import { requireAdmin } from '../src/middleware/authenticate.middleware.js';
import { validateRequest } from '../src/utils/helper.js';
import { eventValidation } from '../src/validators/event.validation.js';

const futureDate = new Date(Date.now() + 86400000);

test('createEvent inserts and returns an event', async (t) => {
  const originalExecute = pool.execute;
  let insertValues;

  pool.execute = async (sql, values) => {
    if (sql.startsWith('INSERT')) {
      insertValues = values;
      return [{ insertId: 12 }];
    }

    return [[{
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
    }]];
  };

  t.after(() => {
    pool.execute = originalExecute;
  });

  const event = await createEvent({
    event_code: 'EVT-001',
    name: 'Tech Meetup',
    venue: 'Convention Hall',
    category: 'Technology',
    event_date: futureDate,
    ticket_price: 25,
    seats_available: 100
  });

  assert.equal(insertValues[0], 'EVT-001');
  assert.equal(event.id, 12);
});

test('getEvents and getEventById return event records', async (t) => {
  const originalExecute = pool.execute;

  pool.execute = async (sql) => {
    if (sql.includes('ORDER BY')) {
      return [[{ id: 12, event_code: 'EVT-001' }]];
    }

    return [[{ id: 12, event_code: 'EVT-001' }]];
  };

  t.after(() => {
    pool.execute = originalExecute;
  });

  assert.equal((await getEvents()).length, 1);
  assert.equal((await getEventById(12)).id, 12);
});

test('updateEvent and deleteEvent update and remove records', async (t) => {
  const originalExecute = pool.execute;
  let deleteCalled = false;

  pool.execute = async (sql, values) => {
    if (sql.startsWith('UPDATE')) {
      return [{ affectedRows: 1 }];
    }

    if (sql.startsWith('DELETE')) {
      deleteCalled = true;
      return [{ affectedRows: 1 }];
    }

    return [[{ id: values[0], event_code: 'EVT-001' }]];
  };

  t.after(() => {
    pool.execute = originalExecute;
  });

  await updateEvent(12, {
    event_code: 'EVT-001',
    name: 'Tech Meetup',
    venue: 'Convention Hall',
    category: 'Technology',
    event_date: futureDate,
    ticket_price: 30,
    seats_available: 90
  });
  assert.equal((await deleteEvent(12)).message, 'Event deleted successfully.');
  assert.equal(deleteCalled, true);
});

test('event route exposes admin-only CRUD endpoints', () => {
  const paths = eventRoutes.stack
    .filter((layer) => layer.route)
    .map((layer) => `${Object.keys(layer.route.methods)[0]} ${layer.route.path}`);

  assert.deepEqual(paths, [
    'post /',
    'get /',
    'get /:id',
    'put /:id',
    'delete /:id'
  ]);
});

test('requireAdmin rejects non-admin users', () => {
  let statusCode;
  let responseBody;

  requireAdmin(
    { user: { role: 'user' } },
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

  assert.equal(statusCode, 403);
  assert.equal(responseBody.message, 'Admin access required.');
});

test('event validation rejects past dates and negative values', async () => {
  const middleware = validateRequest(eventValidation);
  const req = {
    body: {
      event_code: 'EVT-001',
      name: 'Tech Meetup',
      venue: 'Convention Hall',
      category: 'Technology',
      event_date: new Date(Date.now() - 86400000),
      ticket_price: -1,
      seats_available: -1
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
  assert.equal(responseBody.errors.length, 3);
});
