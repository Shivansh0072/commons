import argon2 from 'argon2';
import { connectDB, disconnectDB } from '../config/db.js';
import { Comment } from '../models/Comment.js';
import { Community } from '../models/Community.js';
import { FriendLabel } from '../models/FriendLabel.js';
import { Friendship, normalizePair } from '../models/Friendship.js';
import { Post } from '../models/Post.js';
import { User } from '../models/User.js';
import { DEFAULT_COMMUNITIES } from './constants.js';
import { buildCampusCommunities } from './nitDirectory.js';

/**
 * Idempotent seed script for local development and testing.
 * Run with: `npm run seed` (inside /server or root)
 *
 * All demo accounts use clearly fictional emails & passwords — NEVER commit real student data.
 */
async function seed() {
  await connectDB();

  console.log('[Seed] Ensuring common pools & 31 exclusive NIT campus rooms...');
  const communityMap = new Map();
  for (const data of [...DEFAULT_COMMUNITIES, ...buildCampusCommunities()]) {
    const doc = await Community.findOneAndUpdate(
      { slug: data.slug },
      { $setOnInsert: data },
      { upsert: true, new: true }
    );
    communityMap.set(doc.slug, doc);
  }

  const demoPasswordHash = await argon2.hash('Commons123!', {
    type: argon2.argon2id,
    memoryCost: 19456,
    timeCost: 2,
    parallelism: 1,
  });

  const demoUsers = [
    {
      email: 'admin.demo@nith.ac.in',
      username: 'commons_admin',
      displayName: 'Campus Admin',
      bio: 'Keeping NIT Commons safe, respectful, and welcoming.',
      department: 'Computer Science and Engineering',
      academicYear: 'Fourth Year',
      pronouns: 'They/Them',
      interests: ['Systems', 'Security', 'Community'],
      instituteCode: 'NITH',
      instituteName: 'NIT Hamirpur',
      role: 'admin',
    },
    {
      email: 'mod.demo@nith.ac.in',
      username: 'hill_guardian',
      displayName: 'Hill Guardian',
      bio: 'Community moderator • DM for policy questions.',
      department: 'Electronics and Communication Engineering',
      academicYear: 'Third Year',
      pronouns: 'She/Her',
      interests: ['Photography', 'Music', 'Debate'],
      role: 'moderator',
    },
    {
      email: 'quantumfox@nith.ac.in',
      username: 'quantumfox',
      displayName: 'Quantum Fox',
      bio: 'Exploring technology, music, and Dhauladhar trails.',
      department: 'Material Science and Engineering',
      academicYear: 'Third Year',
      pronouns: 'He/Him',
      interests: ['Coding', 'Music', 'Trekking', 'AI'],
      role: 'student',
    },
    {
      email: 'mountaindev@nith.ac.in',
      username: 'mountain_dev',
      displayName: 'Mountain Dev',
      bio: 'Full-stack builder fueled by late-night Nescafe.',
      department: 'Computer Science and Engineering',
      academicYear: 'Second Year',
      pronouns: 'He/Him',
      interests: ['Web Dev', 'Open Source', 'Chess', 'Coding'],
      role: 'student',
    },
    {
      email: 'pixelwanderer@nith.ac.in',
      username: 'pixelwanderer',
      displayName: 'Pixel Wanderer',
      bio: 'Chasing golden hour sunsets near the auditorium.',
      department: 'Architecture',
      academicYear: 'Third Year',
      pronouns: 'She/Her',
      interests: ['Design', 'Photography', 'Music', 'Coffee'],
      role: 'student',
    },
  ];

  const userDocs = new Map();
  for (const u of demoUsers) {
    const doc = await User.findOneAndUpdate(
      { email: u.email },
      {
        $setOnInsert: {
          ...u,
          usernameLower: u.username.toLowerCase(),
          passwordHash: demoPasswordHash,
          isEmailVerified: true,
          profileCompleted: true,
        },
      },
      { upsert: true, new: true }
    );
    userDocs.set(u.username, doc);
  }

  // Create sample friendships + private labels
  const fox = userDocs.get('quantumfox');
  const dev = userDocs.get('mountain_dev');
  const pixel = userDocs.get('pixelwanderer');
  const mod = userDocs.get('hill_guardian');

  for (const [u1, u2] of [
    [fox, dev],
    [fox, pixel],
    [dev, mod],
  ]) {
    const [userA, userB] = normalizePair(u1._id, u2._id);
    await Friendship.findOneAndUpdate({ userA, userB }, { userA, userB }, { upsert: true });
  }

  await FriendLabel.findOneAndUpdate(
    { ownerId: fox._id, friendId: dev._id },
    { ownerId: fox._id, friendId: dev._id, label: 'Close Friends' },
    { upsert: true }
  );
  await FriendLabel.findOneAndUpdate(
    { ownerId: fox._id, friendId: pixel._id },
    { ownerId: fox._id, friendId: pixel._id, label: 'Bestie' },
    { upsert: true }
  );

  // Create sample posts only if none exist yet
  const existingPosts = await Post.countDocuments();
  if (existingPosts === 0) {
    const samplePosts = [
      {
        authorId: fox._id,
        categoryId: communityMap.get('campus')._id,
        title: 'Best spot to watch the sunset after 5 PM labs?',
        content:
          'New on campus or just looking to switch up my evening walk routine. Apart from the OAT steps, where do you usually go to catch the view of the Dhauladhars?',
        isAnonymous: false,
        upvotes: 18,
        downvotes: 1,
        score: 17,
      },
      {
        authorId: dev._id,
        categoryId: communityMap.get('placements')._id,
        title: 'Honest roadmap for 2nd years aiming for summer internships',
        content:
          'Don’t wait until 5th semester to touch projects or DSA! Spend 1 hour a day on problem solving and build 2 real full-stack apps you can actually deploy and explain in interviews.',
        isAnonymous: false,
        upvotes: 34,
        downvotes: 2,
        score: 32,
      },
      {
        authorId: pixel._id,
        categoryId: communityMap.get('confessions')._id,
        title: 'Unpopular opinion: Rainy days at NITH hit completely differently',
        content:
          'Nothing beats grabbing hot momos or chai while the clouds roll straight through the campus hills. Honestly going to miss this atmosphere so much after graduation.',
        isAnonymous: true,
        upvotes: 42,
        downvotes: 0,
        score: 42,
      },
      {
        authorId: dev._id,
        categoryId: communityMap.get('hostel-life')._id,
        title: 'Which hostel has the most reliable late-night Wi-Fi right now?',
        content:
          'Trying to push a hackathon repo before midnight and packets keep dropping. How is the speed holding up in your block tonight?',
        isAnonymous: true,
        upvotes: 11,
        downvotes: 1,
        score: 10,
      },
      {
        authorId: mod._id,
        categoryId: communityMap.get('suggestions')._id,
        title: 'Welcome to NITH Commons! Quick community guidelines',
        content:
          '1. Be kind — anonymity protects free discussion, never harassment.\n2. Never post real names, roll numbers, or personal info of others.\n3. Use the Report button so moderators can keep the community healthy.\n4. Enjoy meeting verified peers across departments!',
        isAnonymous: false,
        upvotes: 27,
        downvotes: 0,
        score: 27,
      },
    ];

    for (const p of samplePosts) {
      const created = await Post.create(p);
      await Community.findByIdAndUpdate(p.categoryId, { $inc: { postsCount: 1 } });

      if (p.title.includes('sunset')) {
        await Comment.create({
          postId: created._id,
          authorId: pixel._id,
          content: 'The road curving past the auditorium right after drizzle is unbeatable!',
          isAnonymous: false,
          upvotes: 6,
        });
        await Comment.create({
          postId: created._id,
          authorId: dev._id,
          content: 'Roof terrace views near the library side are underrated too.',
          isAnonymous: true,
          upvotes: 3,
        });
        await Post.findByIdAndUpdate(created._id, { commentsCount: 2 });
      }
    }
    console.log(`[Seed] Added ${samplePosts.length} sample discussions.`);
  }

  console.log('\n[Seed] Complete! Demo accounts (Password for all: Commons123!):');
  console.log('  Student:   quantumfox@nith.ac.in   (@quantumfox)');
  console.log('  Student:   mountaindev@nith.ac.in  (@mountain_dev)');
  console.log('  Student:   pixelwanderer@nith.ac.in (@pixelwanderer)');
  console.log('  Moderator: mod.demo@nith.ac.in     (@hill_guardian)');
  console.log('  Admin:     admin.demo@nith.ac.in   (@commons_admin)\n');

  await disconnectDB();
}

seed().catch((err) => {
  console.error('[Seed] Failed:', err);
  process.exit(1);
});
