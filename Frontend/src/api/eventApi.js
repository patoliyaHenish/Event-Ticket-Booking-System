import { baseApi } from './baseApi'

export const eventApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getEvents: builder.query({
      query: (filters = {}) => {
        const params = Object.fromEntries(
          Object.entries(filters).filter(
            ([, value]) => value !== '' && value !== undefined,
          ),
        )

        return {
          url: '/events',
          params,
        }
      },
      providesTags: ['Events'],
    }),
    getEvent: builder.query({
      query: (id) => `/events/${id}`,
      providesTags: (_result, _error, id) => [
        { type: 'Events', id },
      ],
    }),
    getNextEventCode: builder.query({
      query: () => '/events/next-code',
      providesTags: ['Events'],
    }),
    createEvent: builder.mutation({
      query: (event) => ({
        url: '/events',
        method: 'POST',
        body: event,
      }),
      invalidatesTags: ['Events'],
    }),
    updateEvent: builder.mutation({
      query: ({ id, event }) => ({
        url: `/events/${id}`,
        method: 'PUT',
        body: event,
      }),
      invalidatesTags: ['Events'],
    }),
    deleteEvent: builder.mutation({
      query: (id) => ({
        url: `/events/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Events'],
    }),
    addEventSeats: builder.mutation({
      query: ({ id, seats }) => ({
        url: `/events/${id}/seats`,
        method: 'PATCH',
        body: { seats },
      }),
      invalidatesTags: ['Events'],
    }),
  }),
})

export const {
  useAddEventSeatsMutation,
  useCreateEventMutation,
  useDeleteEventMutation,
  useGetEventQuery,
  useGetEventsQuery,
  useGetNextEventCodeQuery,
  useUpdateEventMutation,
} = eventApi
