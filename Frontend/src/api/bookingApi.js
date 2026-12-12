import { baseApi } from './baseApi'

export const bookingApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    bookTickets: builder.mutation({
      query: ({ eventId, tickets }) => ({
        url: `/events/${eventId}/book`,
        method: 'POST',
        body: { tickets },
      }),
      invalidatesTags: ['Events', 'Bookings'],
    }),
  }),
})

export const { useBookTicketsMutation } = bookingApi
