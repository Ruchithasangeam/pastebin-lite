Secure Paste Sharing App (Pastebin-Lite)

This is a **Next.js App Router** application that allows users to create and share text pastes using a unique URL.  
Each paste can optionally expire after a given time (TTL) or after a maximum number of views.

The persistence layer is implemented using **Vercel KV (Redis)** to ensure data survives across requests in a serverless environment.

---

## Tech Stack

- **Next.js (App Router)**
- **TypeScript**
- **Vercel KV (Redis)**
- **Thunder Client / Postman / curl** for API testing

---

## Project Structure

app/
├── api/
│ ├── pastes/
│ │ ├── route.ts           # POST /api/pastes
│ │ └── [id]/route.ts      # GET /api/pastes/:id
│ └── healthz/
│ └── route.ts             # GET /api/healthz
├── p/
│ └── [id]/
│ └── page.tsx             # HTML view of paste
lib/
└── kv.ts                  # Vercel KV client wrapper


## Running Locally

### Install dependencies
```bash
npm install
Start development server
bash
Copy code
npm run dev
Open http://localhost:3000

API Endpoints
Health Check
GET /api/healthz

Returns HTTP 200 and JSON if the service is healthy.

Example response:

json
Copy code
{ "ok": true }
Create a Pastes
POST /api/pastes

Request Body
json
Copy code
{
  "content": "Hello World",
  "ttl_seconds": 300,
  "max_views": 5
}
content is required and must be a non-empty string

ttl_seconds is optional (integer ≥ 1)

max_views is optional (integer ≥ 1)

Response
json
Copy code
{
  "id": "uuid",
  "url": "http://localhost:3000/p/{id}"
}
Fetch a Pastes (API)
GET /api/pastes/{id}

Each successful fetch counts as one view.

Response
json
Copy code
{
  "content": "Hello World",
  "remaining_views": 4,
  "expires_at": "2026-01-01T00:00:00.000Z"
}
remaining_views is null if unlimited

expires_at is null if no TTL

Unavailable pastes (expired, exceeded views, or missing) return:

HTTP 404

JSON error response

View a Pastes (HTML)
GET /p/{id}

Returns HTML containing the paste content

Content is rendered safely (no script execution)

Returns HTTP 404 if unavailable

Local Development Mode
Vercel KV does not work in local development

When running locally:

KV operations are skipped

Static fallback responses are returned

This behavior is intentional and documented

Example local response:

json
Copy code
{
  "content": "Local Dev Mode — KV disabled",
  "remaining_views": null,
  "expires_at": null
}
Production Mode (Vercel)
When deployed to Vercel:

Vercel KV is enabled

TTL expiration is enforced

View counts are decremented atomically

Pastes become unavailable when any constraint is triggered

Unsupported HTTP Methods
The following HTTP methods are intentionally not supported:
-->PUT
-->DELETE

These operations are out of scope for this assignment and return:

json
Copy code
{ "error": "Method not allowed" }
Environment Variables
Create a .env.local file for local development:

env
Copy code
NEXT_PUBLIC_BASE_URL=http://localhost:3000
KV_URL=your_vercel_kv_url
KV_REST_API_URL=your_vercel_kv_rest_url
KV_REST_API_TOKEN=your_vercel_kv_token
API Testing Example
bash
Copy code
curl http://localhost:3000/api/healthz

##Local Development Notes:
 KV is disabled when running locally
 TTL and max views are only enforced in production
 Local dev always shows infinite views and no expiration