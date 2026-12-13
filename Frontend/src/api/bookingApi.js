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
    getMyBookings: builder.query({
      query: () => '/bookings/me',
      providesTags: ['Bookings'],
    }),
    getAllBookings: builder.query({
      query: (filters = {}) => {
        const params = new URLSearchParams()
        Object.entries(filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== '') {
            params.set(key, String(value))
          }
        })
        const qs = params.toString()
        return qs ? `/bookings?${qs}` : '/bookings'
      },
      providesTags: ['Bookings'],
    }),
    cancelBooking: builder.mutation({
      query: (id) => ({
        url: `/bookings/${id}/cancel`,
        method: 'POST',
      }),
      invalidatesTags: ['Bookings', 'Events'],
    }),
  }),
})

export const {
  useBookTicketsMutation,
  useGetAllBookingsQuery,
  useGetMyBookingsQuery,
  useCancelBookingMutation,
} = bookingApi
