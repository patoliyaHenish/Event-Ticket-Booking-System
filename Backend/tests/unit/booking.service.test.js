import test from 'node:test';
import assert from 'node:assert/strict';

import { bookTicketsValidation } from '../../src/validators/booking.validator.js';
import { createBookingService } from '../../src/services/booking.service.js';

test('bookTicketsValidation accepts valid whole number tickets >= 1', async () => {
  const result = await bookTicketsValidation.validate(
    { tickets: 2 },
    { abortEarly: false, strict: false, stripUnknown: false }
  );
  assert.deepEqual(result, { tickets: 2 });
});

test('bookTicketsValidation rejects missing, zero, negative, decimal, and unknown fields', async () => {
  await assert.rejects(() => bookTicketsValidation.validate({}, { abortEarly: false }));
  await assert.rejects(() => bookTicketsValidation.validate({ tickets: 0 }, { abortEarly: false }));
  await assert.rejects(() => bookTicketsValidation.validate({ tickets: -2 }, { abortEarly: false }));
  await assert.rejects(() => bookTicketsValidation.validate({ tickets: 1.5 }, { abortEarly: false }));
  await assert.rejects(() =>
    bookTicketsValidation.validate(
      { tickets: 2, userId: 99 },
      { abortEarly: false, strict: true }
    )
  );
});

test('bookTickets successfully books tickets and calculates total price', async () => {
  let receivedArgs = null;
  const service = createBookingService({
    bookTicketsTransaction: async (args) => {
      receivedArgs = args;
      return {
        id: 1,
        user_id: args.userId,
        event_id: args.eventId,
        tickets: args.tickets,
        total_price: '998.00',
        status: 'confirmed',
      };
    },
  });

  const booking = await service.bookTickets({
    userId: 7,
    eventId: 5,
    tickets: 2,
  });

  assert.deepEqual(receivedArgs, { userId: 7, eventId: 5, tickets: 2 });
  assert.equal(booking.id, 1);
  assert.equal(booking.user_id, 7);
  assert.equal(booking.event_id, 5);
  assert.equal(booking.tickets, 2);
  assert.equal(booking.total_price, '998.00');
  assert.equal(booking.status, 'confirmed');
});

test('bookTickets propagates EVENT_NOT_FOUND, EVENT_STARTED, and INSUFFICIENT_SEATS errors', async () => {
  for (const code of ['EVENT_NOT_FOUND', 'EVENT_STARTED', 'INSUFFICIENT_SEATS']) {
    const service = createBookingService({
      bookTicketsTransaction: async () => {
        const err = new Error(code);
        err.code = code;
        throw err;
      },
    });

    await assert.rejects(
      () => service.bookTickets({ userId: 1, eventId: 1, tickets: 1 }),
      (err) => err.code === code
    );
  }
});
