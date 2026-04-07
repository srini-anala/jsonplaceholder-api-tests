# JSONPlaceholder API Tests

Automated API tests for [JSONPlaceholder](https://jsonplaceholder.typicode.com/), a fake REST API commonly used for testing and prototyping.

These tests treat the API as if it were a fully RESTful service. Tests that expose deviations from REST conventions are included intentionally and are expected to fail.

## Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- npm (included with Node.js)

## Setup

1. Clone this repository and navigate into the project directory.

2. Install dependencies:

```bash
npm install
```

## Running the Tests

```bash
npm test
```

All tests run from the command line via Jest. You should see output showing 10 passing tests and 3 failing tests. The failures are intentional and are documented below.

## Technology Choices

### Why TypeScript?

TypeScript adds static type checking on top of JavaScript. This catches common mistakes at compile time rather than at runtime, which is especially helpful when working with API response data. It also provides better editor support with autocompletion and inline documentation.

### Why Jest?

Jest is the most widely adopted JavaScript testing framework. It requires minimal configuration, includes its own assertion library (no need for a separate `expect` or `assert` package), and produces clear, readable test output. The `ts-jest` preset allows Jest to run TypeScript files directly without a separate compilation step.

### Why Axios?

Axios is a popular HTTP client that works in both Node.js and browser environments. Compared to the built-in `fetch` API, Axios automatically parses JSON responses, throws errors on non-2xx status codes (which simplifies error testing), and provides a cleaner syntax for setting headers and request bodies.

### Test Structure

Each test file is organised by HTTP method, with one `describe` block per endpoint. Each `it` block tests a single behaviour. This makes it straightforward to identify which endpoint and operation a test covers.

Tests that document bugs are clearly marked with a `// BUG:` comment explaining the expected REST behaviour and why the test fails.

## Known Bugs and REST Deviations

JSONPlaceholder simulates mutations but does not persist them. POST, PUT, PATCH, and DELETE requests return realistic responses, but the data on the server never actually changes. This is by design (it is a fake API), but it violates REST principles.

The following tests are **expected to fail**:

| Test | Expected (REST) | Actual | Description |
|------|-----------------|--------|-------------|
| POST then GET the new resource | `200` with the created post | `404` | A RESTful API should persist created resources so they can be retrieved |
| DELETE then GET the same resource | `404` | `200` with the original post | A RESTful API should remove deleted resources so subsequent GETs return 404 |
| PUT to a non-existent resource (`/posts/9999`) | `404` (or `201` if the API supports upsert) | `500` Internal Server Error | A RESTful API should never return 500 for a structurally valid request |

## Endpoints Covered

- `GET /posts` - list all posts
- `GET /posts/:id` - retrieve a single post
- `POST /posts` - create a new post
- `PUT /posts/:id` - full replacement update
- `PATCH /posts/:id` - partial update
- `DELETE /posts/:id` - delete a post
- `GET /posts/:id/comments` - nested resource (comments on a post)
- `GET /comments?postId=:id` - query parameter filtering
