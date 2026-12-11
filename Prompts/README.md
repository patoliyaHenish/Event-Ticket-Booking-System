Project Documentation :-

1. set up the backend boiler plate and install dependency

2. created react project

3.imeplement redux toolkit for api calling 

Ran list workspace root directory
Analyzed package.json:L1-23
Ran list Frontend/src files
Ran list Frontend/src/api files
Analyzed main.jsx:L1-10
Analyzed App.jsx:L1-100
Ran list Backend/routes files
Analyzed index.js:L1-39
Analyzed index.js:L1-8
Analyzed auth.route.js:L1-9
Ran install @reduxjs/toolkit and react-redux · Exited with code 1

Installing `@reduxjs/toolkit` and `react-redux` in `Frontend`...

Ran install @reduxjs/toolkit and react-redux
Created baseApi.js
Created index.js
Edited main.jsx
Ran run Frontend build and lint

Redux Toolkit (with RTK Query) is now set up for API calling in the frontend:

### Changes Made
1. **Installed Dependencies** in [package.json](file:///e:/Interesting%20Work/Event%20Ticket%20Booking%20System/Frontend/package.json):
   - `@reduxjs/toolkit` and `react-redux`
2. **Created RTK Query Base API** at [baseApi.js](file:///e:/Interesting%20Work/Event%20Ticket%20Booking%20System/Frontend/src/api/baseApi.js):
   - Configured `fetchBaseQuery` with `baseUrl` (`import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'`), `credentials: 'include'`, and `prepareHeaders` to attach `Authorization: Bearer <token>` from `localStorage` when present.
   - Defined `tagTypes: ['Auth', 'Events', 'Bookings']` for cache invalidation.
3. **Configured Redux Store** at [index.js](file:///e:/Interesting%20Work/Event%20Ticket%20Booking%20System/Frontend/src/store/index.js):
   - Registered `baseApi.reducer` and `baseApi.middleware`, and enabled `setupListeners(store.dispatch)`.
4. **Wired Provider** in [main.jsx](file:///e:/Interesting%20Work/Event%20Ticket%20Booking%20System/Frontend/src/main.jsx):
   - Wrapped `<App />` with `<Provider store={store}>`.

### Verification
- `npm run build` in `Frontend` succeeded (`✓ built in 1.13s`).
- `npm run lint` (`oxlint`) passed with 0 warnings and 0 errors.

### Usage Example
To add endpoints, create a feature API slice (e.g., `Frontend/src/api/authApi.js`) using `baseApi.injectEndpoints`:
```js
import { baseApi } from './baseApi'

export const authApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    login: builder.mutation({
      query: (credentials) => ({
        url: '/auth/login',
        method: 'POST',
        body: credentials,
      }),
      invalidatesTags: ['Auth'],
    }),
  }),
})

export const { useLoginMutation } = authApi
```