import "dotenv/config";
import { prisma } from "./db.js";
import {
  createUser,
  createPost,
  follow,
  likePost,
  addComment,
} from "./queries.js";

async function main() {
  console.log("Seeding…");
  await prisma.$transaction([
    prisma.like.deleteMany(),
    prisma.comment.deleteMany(),
    prisma.follow.deleteMany(),
    prisma.post.deleteMany(),
    prisma.user.deleteMany(),
  ]);

  const alice = await createUser({ username: "alice", displayName: "Alice" });
  const bob = await createUser({ username: "bob", displayName: "Bob" });
  const carol = await createUser({ username: "carol", displayName: "Carol" });

  await follow({ followerId: alice.id, followingId: bob.id });
  await follow({ followerId: alice.id, followingId: carol.id });

  for (let i = 0; i < 5; i++) {
    await createPost({ authorId: bob.id, body: `Bob's post #${i + 1}` });
    await createPost({ authorId: carol.id, body: `Carol's post #${i + 1}` });
  }
  const alicePost = await createPost({ authorId: alice.id, body: "Hello world from Alice" });
  await likePost({ userId: bob.id, postId: alicePost.id });
  await addComment({ postId: alicePost.id, authorId: carol.id, body: "Welcome!" });

  console.log("Done. Users:", { alice: alice.id, bob: bob.id, carol: carol.id });
  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error(e);
  await prisma.$disconnect();
  process.exit(1);
});
