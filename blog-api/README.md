# Blog API

Node.js + Express + Prisma (SQLite) blog backend with JWT auth, owner-based authorisation, and integration tests.

## Models

- **User** — `id, email, username, passwordHash` + 1:1 `Profile`
- **Profile** — `bio, avatarUrl` (auto-created on register)
- **Post** — `title, content, published, authorId, timestamps`
- **Comment** — `body, postId, authorId, createdAt`

Cascading deletes on user → posts/comments/profile, post → comments.

## Endpoints

```
GET    /api/health
POST   /api/auth/register      { email, username, password }   → { token, user }
POST   /api/auth/login         { email, password }              → { token, user }

GET    /api/users/:id                                            (public)
PATCH  /api/users/me/profile   { bio?, avatarUrl? }              (auth)

GET    /api/posts?limit=20&cursor=...                            (public, cursor-paginated)
GET    /api/posts/:id                                            (public, with comments)
POST   /api/posts              { title, content, published? }   (auth)
PATCH  /api/posts/:id          { title?, content?, published? } (auth + owner)
DELETE /api/posts/:id                                            (auth + owner)

POST   /api/posts/:id/comments              { body }             (auth)
DELETE /api/posts/:id/comments/:commentId                        (auth + owner)
```

## Auth & authorisation

- Passwords hashed with `bcryptjs` (10 rounds)
- JWT (`HS256`, 7-day expiry) signed with `JWT_SECRET`
- `requireAuth` middleware verifies the bearer token and attaches `req.user`
- `requireOwner(getOwnerId)` higher-order middleware enforces resource ownership — returns 403 for non-owners and 404 for missing resources
- All inputs validated with `zod`; validation errors surface as HTTP 400 with details

## Quick start

```bash
npm install
npx prisma migrate dev --name init
npm run dev          # http://localhost:4001
npm test             # supertest integration suite
```

## Curl examples

```bash
# Register
curl -X POST http://localhost:4001/api/auth/register \
  -H 'Content-Type: application/json' \
  -d '{"email":"a@b.com","username":"alice","password":"secret123"}'

# Create post (paste the token)
curl -X POST http://localhost:4001/api/posts \
  -H 'Authorization: Bearer <token>' \
  -H 'Content-Type: application/json' \
  -d '{"title":"Hello","content":"World"}'

# Paginate posts
curl 'http://localhost:4001/api/posts?limit=10'
curl 'http://localhost:4001/api/posts?limit=10&cursor=<lastId>'
```
