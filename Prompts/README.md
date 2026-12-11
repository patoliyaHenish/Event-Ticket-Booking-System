Project Documentation :-

1. set up the backend boiler plate and install dependency

2. created react project

3. 
## My AI Usage

### AI Tools Used

- **GitHub Copilot (Copilot SDK in VS Code):** Used as an AI coding assistant to inspect the backend, implement the user registration flow, and validate the result.

### How I Used AI

- I asked Copilot to create one registration controller, one registration service, and one registration route for a user.
- Copilot inspected the existing Express backend structure, the `users` table schema, the existing authentication route, and the available dependencies.
- Copilot implemented `POST /api/auth/register` by:
  - Adding a service that validates `name`, `email`, and `password`.
  - Normalizing the user name and email.
  - Hashing passwords with `bcryptjs`.
  - Inserting the user into the `users` table with the default `user` role.
  - Returning the newly created user's public fields without exposing the password.
  - Handling duplicate emails with a conflict response.
  - Adding controller responses for successful registration, validation errors, duplicate emails, and unexpected server errors.
  - Replacing the placeholder authentication route with the registration route.
- Copilot also added focused tests for password hashing, database insert parameters, input validation, and route registration.
- I used Copilot to run syntax checks and the backend test suite. The test suite passed all three registration tests.

### Reflection on AI Impact

AI significantly improved my workflow by reducing the time spent searching the project and identifying the existing backend conventions. It helped me move from the request to a complete, structured implementation across the service, controller, route, and test layers.

The most valuable impact was the ability to quickly connect the user request to the existing codebase: the `users` table schema, Express router structure, `bcryptjs` dependency, and database pool. AI also helped identify relevant edge cases, including empty input, email normalization, duplicate emails, and password hashing.

At the same time, I treated the generated implementation as a starting point rather than accepting it without review. I verified the code through syntax checks and tests, and I inspected the project files to ensure the implementation matched the existing architecture. This approach made AI useful as a productive coding partner while keeping final technical responsibility with me.

4.  