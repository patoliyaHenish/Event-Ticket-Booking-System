import { baseApi } from './baseApi'

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    register: builder.mutation({
      query: (user) => ({
        url: '/auth/register',
        method: 'POST',
        body: user,
      }),
      invalidatesTags: ['Auth'],
    }),
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['Auth'],
    }),
    logout: builder.mutation({
      query: () => ({
        url: '/auth/logout',
        method: 'POST',
      }),
      invalidatesTags: ['Auth'],
    }),
    profile: builder.query({
      query: () => '/profile',
      providesTags: ['Auth'],
    }),
    changePassword: builder.mutation({
      query: (passwords) => ({
        url: '/profile/change-password',
        method: 'PUT',
        body: passwords,
      }),
      invalidatesTags: ['Auth'],
    }),
  }),
})

export const {
  useLoginMutation,
  useLogoutMutation,
  useChangePasswordMutation,
  useProfileQuery,
  useRegisterMutation,
} = authApi
