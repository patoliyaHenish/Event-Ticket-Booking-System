import assert from 'node:assert/strict';
import test from 'node:test';

import { createEventService } from '../../src/services/event.service.js';

test('listUpcomingEvents returns paginated response', async () => {
  const repository = {
    findUpcomingEvents: async () => [{ id: 12 }],
    countUpcomingEvents: async () => 25
  };
  const service = createEventService(repository);

  const result = await service.listUpcomingEvents({
    page: 2,
    limit: 10
  });

  assert.deepEqual(result.events, [{ id: 12 }]);
  assert.deepEqual(result.pagination, {
    page: 2,
    limit: 10,
    total: 25,
    totalPages: 3
  });
});

test('updateEvent rejects seats below confirmed bookings', async () => {
  const repository = {
    findEventById: async () => ({ id: 12, seats_available: 100 }),
    getBookedTicketsCount: async () => 20,
    updateEvent: async () => assert.fail('update should not run')
  };
  const service = createEventService(repository);

  await assert.rejects(
    service.updateEvent(12, {
      seats_available: 10
    }),
    (error) => error.code === 'SEATS_BELOW_BOOKED'
  );
});

test('deleteEvent rejects events with bookings', async () => {
  const repository = {
    findEventById: async () => ({ id: 12 }),
    countBookings: async () => 2,
    deleteEvent: async () => assert.fail('delete should not run')
  };
  const service = createEventService(repository);

  await assert.rejects(
    service.deleteEvent(12),
    (error) => error.code === 'EVENT_HAS_BOOKINGS'
  );
});

test('addSeats increments existing availability', async () => {
  let calls = 0;
  const repository = {
    findEventById: async () => {
      calls += 1;
      return {
        id: 12,
        seats_available: calls === 1 ? 100 : 150
      };
    },
    addSeats: async (eventId, seats) => {
      assert.equal(eventId, 12);
      assert.equal(seats, 50);
      return {
        id: 12,
        seats_available: 150
      };
    }
  };
  const service = createEventService(repository);

  const event = await service.addSeats(12, 50);

  assert.equal(event.seats_available, 150);
});

test('getEventById throws for missing event', async () => {
  const service = createEventService({
    findEventById: async () => null
  });

  await assert.rejects(
    service.getEventById(999),
    (error) => error.code === 'EVENT_NOT_FOUND'
  );
});

test('getNextEventCode returns the first available EV code', async () => {
  const service = createEventService({
    findEventCodes: async () => [
      { event_code: 'EV1' },
      { event_code: 'EV3' },
      { event_code: 'EVT-001' }
    ]
  });

  assert.equal(await service.getNextEventCode(), 'EV2');
});
