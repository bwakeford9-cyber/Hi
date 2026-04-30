import { prisma } from "./db.js";

/**
 * USERS
 */
export async function createUser({ username, displayName, bio }) {
  return prisma.user.create({ data: { username, displayName, bio } });
}

export async function getUserByUsername(username) {
  return prisma.user.findUnique({
    where: { username },
    include: {
      _count: { select: { posts: true, followers: true, following: true } },
    },
  });
}

/**
 * POSTS
 */
export async function createPost({ authorId, body }) {
  return prisma.post.create({ data: { authorId, body } });
}

export async function getPost(postId) {
  return prisma.post.findUnique({
    where: { id: postId },
    include: {
      author: { select: { id: true, username: true, displayName: true } },
      _count: { select: { comments: true, likes: true } },
    },
  });
}

export async function deletePost(postId) {
  return prisma.post.delete({ where: { id: postId } });
}

/**
 * COMMENTS
 */
export async function addComment({ postId, authorId, body }) {
  return prisma.comment.create({ data: { postId, authorId, body } });
}

export async function listComments(postId, { take = 20, cursor = null } = {}) {
  const items = await prisma.comment.findMany({
    where: { postId },
    take: take + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: { createdAt: "asc" },
    include: { author: { select: { id: true, username: true, displayName: true } } },
  });
  const hasMore = items.length > take;
  return {
    items: hasMore ? items.slice(0, take) : items,
    nextCursor: hasMore ? items[take - 1].id : null,
  };
}

/**
 * LIKES + FOLLOWS (composite-key tables)
 */
export async function likePost({ userId, postId }) {
  // Idempotent: ignore duplicates via composite primary key.
  try {
    return await prisma.like.create({ data: { userId, postId } });
  } catch (e) {
    if (e.code === "P2002") return null; // already liked
    throw e;
  }
}

export async function unlikePost({ userId, postId }) {
  try {
    return await prisma.like.delete({ where: { userId_postId: { userId, postId } } });
  } catch (e) {
    if (e.code === "P2025") return null; // wasn't liked
    throw e;
  }
}

export async function follow({ followerId, followingId }) {
  if (followerId === followingId) {
    throw new Error("A user cannot follow themselves.");
  }
  try {
    return await prisma.follow.create({ data: { followerId, followingId } });
  } catch (e) {
    if (e.code === "P2002") return null; // already following
    throw e;
  }
}

export async function unfollow({ followerId, followingId }) {
  try {
    return await prisma.follow.delete({
      where: { followerId_followingId: { followerId, followingId } },
    });
  } catch (e) {
    if (e.code === "P2025") return null;
    throw e;
  }
}

/**
 * FEEDS
 *
 * `getUserFeed(userId, { cursor, limit, includeSelf, search })`
 *   - Returns posts authored by users the given user follows, optionally
 *     including their own posts.
 *   - Cursor pagination on `(createdAt DESC, id DESC)` for stable ordering.
 *   - Optional `search` substring filter on post body.
 */
export async function getUserFeed(
  userId,
  { cursor = null, limit = 20, includeSelf = true, search = null } = {}
) {
  const take = Math.min(Math.max(limit, 1), 50);

  // Resolve author set
  const followRows = await prisma.follow.findMany({
    where: { followerId: userId },
    select: { followingId: true },
  });
  const authorIds = followRows.map((r) => r.followingId);
  if (includeSelf) authorIds.push(userId);
  if (authorIds.length === 0) return { items: [], nextCursor: null };

  const where = {
    authorId: { in: authorIds },
    ...(search ? { body: { contains: search } } : {}),
  };

  // For cursor pagination we use Prisma's `cursor` on `id` ordering by createdAt desc.
  const items = await prisma.post.findMany({
    where,
    take: take + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    include: {
      author: { select: { id: true, username: true, displayName: true } },
      _count: { select: { comments: true, likes: true } },
    },
  });

  const hasMore = items.length > take;
  const page = hasMore ? items.slice(0, take) : items;
  return {
    items: page,
    nextCursor: hasMore ? page[page.length - 1].id : null,
  };
}

/**
 * EXPLORE feed: most recent posts globally, optionally filtered.
 */
export async function getExploreFeed({ cursor = null, limit = 20, search = null } = {}) {
  const take = Math.min(Math.max(limit, 1), 50);
  const items = await prisma.post.findMany({
    where: search ? { body: { contains: search } } : undefined,
    take: take + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    include: {
      author: { select: { id: true, username: true, displayName: true } },
      _count: { select: { comments: true, likes: true } },
    },
  });
  const hasMore = items.length > take;
  const page = hasMore ? items.slice(0, take) : items;
  return {
    items: page,
    nextCursor: hasMore ? page[page.length - 1].id : null,
  };
}
