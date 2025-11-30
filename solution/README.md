# SWStarter - Quick Start Guide

A Star Wars search application built with React (frontend) and Node.js/Express (backend).
The server Returns search results from the Star Wars API (https://swapi.tech/)

## Prerequisites

- Node.js v22.0.0 or higher
- Yarn v1.22.x or higher

## Configuration

The server can be configured via environment variables. Create a `.env` file in the `server/` directory:

```bash
cd server
cp .env.example .env
```

Available environment variables (see [server/.env.example](server/.env.example)):

- `PORT` - Server port (default: 8080)
- `SWAPI_BASE_URL` - Star Wars API base URL (default: https://swapi.tech/api)
- `NODE_ENV` - Environment (default: development)
- `ALLOWED_ORIGINS` - Comma-separated list of allowed origins (default: http://localhost:3000,http://localhost:8080)

## Running Locally

### Option 1: Run Client and Server Separately

1. Create environment file:

```bash
cd server
cp .env.example .env
```

2. Install dependencies:

```bash
# Install server dependencies
cd server
yarn install
yarn start

# Install client dependencies
cd ../client
yarn install
yarn start
```

2. Open your browser: navigate to `http://localhost:3000`

### Option 2: Run with Docker

1. Create environment file:

```bash
cd server
cp .env.example .env
cd ..
```

2. Build the Docker image:

```bash
docker build -t swstarter .
```

3. Run the container with environment file:

```bash
docker run -p 8080:8080 --env-file ./server/.env swstarter
```

Or pass environment variables directly:

```bash
docker run -p 8080:8080 \
  -e PORT=8080 \
  -e NODE_ENV=production \
  -e SWAPI_BASE_URL=https://swapi.tech/api \
  -e ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8080 \
  swstarter
```

4. Open your browser: navigate to `http://localhost:8080`

## API Endpoints

### Analytics Stats Endpoint

The server provides an analytics endpoint that returns statistics about search queries:

```bash
# Get analytics statistics
curl http://localhost:8080/api/analytics/stats
```

Example response:

```json
{
  "topQueries": [
    { "query": "luke", "count": 15, "percentage": 25.5 },
    { "query": "vader", "count": 10, "percentage": 17.0 }
  ],
  "averageDuration": 245.67,
  "totalQueries": 59,
  "successRate": 0.9492,
  "hourlyDistribution": {
    "14": 12,
    "15": 23,
    "16": 24
  },
  "lastComputedAt": 1732896000000
}
```

The stats are automatically recomputed every 5 minutes.

## Technologies Used

### Global

- Uses Yarn for package management
- TypeScript is used throughout for type safety

### Client

- React 19
- TypeScript 5
- React Router 7
- Context API (for state management)
- SASS (for styling)
- Vite (build tool)

### Server

- Node.js 22 with TypeScript
- Express 4
- Log4js (logging)
- Helmet (security)
- CORS (cross-origin)
- Compression (response compression)
- Express Rate Limit (DOS protection)

## Development Notes

### Choices and decisions

- I used my own boilerplate to start the webclient project. This boilerplate consisted od a working React app made with the deprecated create-react-app (which I modified to use Vite as per the React team recommendation), a Express 4 Node app and the Dockerfile structure with node-alpine images.
- The server app follows a atructure of a layered application (api, controller, services and repo), with a clear separation of concerns. The client app follows the structure of a simple client app with state management, an api client, pages and view components.
- In-Memory Storage for Analytics: The analytics system uses in-memory storage (simple array) for query events rather than a database. This design choice prioritizes simplicity and is appropriate for this demo application. Otherwise, wI would have picked a ORM lib and connect to a document or relational database.
- The use of cache (Redis) is highly recommended for this type of problem, but was not implemented. The fetching of each person or film details, triggers an array of round trips to the SWAPI service on every request, wihch is not ideal. Caching this type of request in a prod ready environment would make significant cost reduction in terms of requests to a thrid party API.

### Using Prompts

AI prompts were used in this project to generate some of the code in this submission:

- SASS styling from the Zeplin screens.
- A final code refinement after the core implementation of the core client and server
- All unit tests (both client and server))
