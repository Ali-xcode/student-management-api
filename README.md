# Student Management REST API

A backend-only REST API for managing student records, created for the CSEC-ASTU Dev Bootcamp Backend Development homework. It uses Node.js and Express.js with in-memory storage; it does not include a frontend or database.

## Features

- Create, list, retrieve, update, and delete students.
- Validate required fields, string values, email addresses, and academic years.
- Prevent duplicate email addresses (case-insensitive).
- Generate UUIDs and creation/update timestamps.
- Return consistent JSON response envelopes and meaningful HTTP status codes.
- Handle invalid JSON and unknown endpoints centrally.
- Secure common HTTP response headers with Helmet.
- Test endpoints with Node.js's built-in test runner and Supertest.

## Technologies

- Node.js 18 or newer
- Express.js
- dotenv
- Helmet
- Nodemon (development)
- Supertest (endpoint tests)

## Project structure

```text
student-management-api/
├── src/
│   ├── controllers/studentController.js
│   ├── data/students.js
│   ├── middleware/
│   │   ├── errorHandler.js
│   │   └── notFound.js
│   ├── routes/studentRoutes.js
│   ├── utils/response.js
│   └── app.js
├── test/studentRoutes.test.js
├── postman/
│   ├── student-management-api.postman_collection.json
│   └── student-management-api.postman_environment.json
├── .env.example
├── .gitignore
├── package.json
└── server.js
```

## Requirements and installation

Install Node.js 18 or newer, then install dependencies from the project directory:

```sh
npm install
```

Copy `.env.example` to `.env` and configure the port:

```env
PORT=3000
NODE_ENV=development
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

## Start the server

Development mode (restarts when files change):

```sh
npm run dev
```

Production mode:

```sh
npm start
```

The API is available at `http://localhost:3000` by default. Set `PORT` in `.env` to use a different port.

## API endpoints

All endpoints use the `/api/students` base path and JSON request/response bodies.

| Method | Endpoint | Description | Success |
| --- | --- | --- | --- |
| `GET` | `/api/students` | List all students | `200 OK` |
| `GET` | `/api/students/:id` | Retrieve one student | `200 OK` |
| `POST` | `/api/students` | Create a student | `201 Created` |
| `PUT` | `/api/students/:id` | Replace a student's editable fields | `200 OK` |
| `DELETE` | `/api/students/:id` | Delete a student | `200 OK` |

Each student has `id`, `firstName`, `lastName`, `email`, `department`, `year`, `createdAt`, and `updatedAt`. The API generates `id` and timestamps; do not include them in create or update bodies. `PUT` requires all five editable fields. Academic `year` must be an integer from 1 through 6.

### Validation and error handling

- `firstName`, `lastName`, `email`, and `department` are required non-empty strings; surrounding whitespace is removed.
- `email` must have a basic valid email format. Duplicate addresses are rejected case-insensitively with `409 Conflict`.
- `year` must be an integer from 1 through 6.
- Both `POST` and `PUT` validate all five editable fields. `PUT` replaces the editable student fields; it is not a partial update. The existing `id` and `createdAt` are preserved.
- Missing request bodies, invalid fields, and malformed JSON return `400 Bad Request`. Missing students and unknown endpoints return `404 Not Found`.
- Unexpected server errors are logged on the server and return a generic `500 Internal Server Error` response without stack traces or internal details.

### Request body example

```json
{
  "firstName": "Abebe",
  "lastName": "Kebede",
  "email": "abebe.kebede@example.edu.et",
  "department": "Software Engineering",
  "year": 2
}
```

### Response examples

Successful response:

```json
{
  "success": true,
  "message": "Student created successfully",
  "data": {
    "id": "generated-uuid",
    "firstName": "Abebe",
    "lastName": "Kebede",
    "email": "abebe.kebede@example.edu.et",
    "department": "Software Engineering",
    "year": 2,
    "createdAt": "2026-01-01T12:00:00.000Z",
    "updatedAt": "2026-01-01T12:00:00.000Z"
  }
}
```

Error response:

```json
{
  "success": false,
  "message": "Student not found"
}
```

### HTTP status codes

- `200 OK`: request succeeded.
- `201 Created`: student created.
- `400 Bad Request`: invalid or incomplete input, including malformed JSON.
- `404 Not Found`: student or endpoint does not exist.
- `409 Conflict`: email address is already registered.
- `500 Internal Server Error`: unexpected server error; internal details are not returned.

## Test with Postman or Thunder Client

1. Start the server using `npm run dev`.
2. In Postman, import `postman/student-management-api.postman_collection.json` and `postman/student-management-api.postman_environment.json`.
3. Select the **Student Management API Local** environment. Its `baseUrl` is `http://localhost:3000`.
4. Run the collection's **Students** folder in order. The create request saves its returned ID and email for the get, update, and delete requests.
5. The **Validation failures** and **Missing student examples** folders include invalid input, duplicate email, and nonexistent-student requests with expected error statuses.

In Thunder Client, create requests using the endpoint table and request body example; set `Content-Type: application/json` for `POST` and `PUT`.

## curl examples

The commands below work in a POSIX shell. In Windows PowerShell, use `curl.exe` instead of `curl` if the `curl` alias is active.

Create:

```sh
curl -i -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Abebe","lastName":"Kebede","email":"abebe.kebede@example.edu.et","department":"Software Engineering","year":2}'
```

List all:

```sh
curl -i http://localhost:3000/api/students
```

Retrieve one (replace `STUDENT_ID` with an ID returned by the API):

```sh
curl -i http://localhost:3000/api/students/STUDENT_ID
```

Update (send all editable fields):

```sh
curl -i -X PUT http://localhost:3000/api/students/STUDENT_ID \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Abebe","lastName":"Kebede","email":"abebe.kebede@example.edu.et","department":"Computer Science","year":3}'
```

Delete:

```sh
curl -i -X DELETE http://localhost:3000/api/students/STUDENT_ID
```

Try a validation error:

```sh
curl -i -X POST http://localhost:3000/api/students \
  -H "Content-Type: application/json" \
  -d '{"firstName":"Abebe","email":"invalid","year":9}'
```

Run the automated tests:

```sh
npm test
```

## Known limitations

- Student data is stored in memory and resets whenever the server restarts.
- This starter API does not include authentication, authorization, pagination, or database persistence.
- Email validation is a basic format check; it does not verify that an address exists.

## Future improvements

- Persist student records in a database.
- Add authentication and role-based authorization.
- Add pagination, filtering, and sorting to the list endpoint.
- Add API documentation and integration tests against a persistent test database.
