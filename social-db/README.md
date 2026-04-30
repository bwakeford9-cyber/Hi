# Social DB

Prisma + SQLite schema and TypeScript-style query module for a small social-media app.

## Models

```
User       (id, username UNIQUE, displayName, bio, createdAt)
  ├── Post[] (cascade)
  ├── Comment[]
  ├── Like[]
  ├── Follow[] (as Follower)
  └── Follow[] (as Following)

Post       (id, body, createdAt)
  ├── Comment[]
  └── Like[]

Comment    (id, body, createdAt, postId, authorId)

Like       composite PK (userId, postId)            ← prevents double-likes
Follow     composite PK (followerId, followingId)   ← prevents duplicate follows
```

Key indexes:
- `Post(authorId, createdAt)` and `Post(createdAt)` — fast feed queries
- `Comment(postId, createdAt)` — chronological comment listing
- `Follow(followingId)` — fast follower count / "who follows me"
- `User(username)` — handle lookups

## Setup

```bash
npm install
cp .env.example .env   # if you create one; .env already exists locally
npx prisma migrate dev --name init
npm run seed           # creates 3 users + sample posts
npm test
```

## Query module (`src/queries.js`)

```js
import {
  createUser, getUserByUsername,
  createPost, getPost, deletePost,
  addComment, listComments,
  likePost, unlikePost,
  follow, unfollow,
  getUserFeed, getExploreFeed,
} from "./src/queries.js";
```

### `getUserFeed(userId, { cursor, limit, includeSelf, search })`

Returns posts authored by users the given user follows (and optionally themselves), newest first, with stable `(createdAt DESC, id DESC)` ordering for cursor pagination.

```js
let cursor = null;
do {
  const page = await getUserFeed(userId, { cursor, limit: 20 });
  for (const p of page.items) console.log(p.author.username, p.body);
  cursor = page.nextCursor;
} while (cursor);
```

### `getExploreFeed({ cursor, limit, search })`

Same shape, but global rather than follow-graph filtered.

## Why composite keys for Like / Follow

Using `@@id([userId, postId])` and `@@id([followerId, followingId])` gives us:

1. **Database-level uniqueness** — no duplicate likes / follows possible
2. **Free idempotency** — wrap `create` in a try/catch on `P2002` to no-op
3. **Smaller index** than a synthetic `id` + unique constraint

## Tests

`tests/queries.test.js` covers:

- Feed correctness (followed authors only, self inclusion toggle)
- Cursor pagination (no overlap between pages)
- Search filter
- Empty-feed edge case
- Idempotent likes
- Self-follow rejection
