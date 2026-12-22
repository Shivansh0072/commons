import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizePair } from '../src/models/Friendship.js';
import { isAllowedInstitutionalEmail } from '../src/utils/email.js';
import { signToken, verifyToken } from '../src/utils/jwt.js';
import { serializePost, serializePublicUser } from '../src/utils/privacy.js';

test('Email domain validation accepts valid @nith.ac.in addresses only', () => {
  assert.equal(isAllowedInstitutionalEmail('22bcs001@nith.ac.in', 'nith.ac.in'), true);
  assert.equal(isAllowedInstitutionalEmail('QuantumFox@NITH.AC.IN', 'nith.ac.in'), true);

  // Spoofing attempts MUST be rejected
  assert.equal(isAllowedInstitutionalEmail('fake.nith.ac.in@gmail.com', 'nith.ac.in'), false);
  assert.equal(isAllowedInstitutionalEmail('attacker@nith.ac.in.evil.com', 'nith.ac.in'), false);
  assert.equal(isAllowedInstitutionalEmail('student@sub.nith.ac.in', 'nith.ac.in'), false);
  assert.equal(isAllowedInstitutionalEmail('notanemail', 'nith.ac.in'), false);
  assert.equal(isAllowedInstitutionalEmail('bad email@nith.ac.in', 'nith.ac.in'), false);
});

test('JWT sign and verify round-trip works and rejects tampering', () => {
  const token = signToken({ sub: 'user123', role: 'student' }, '1h');
  const decoded = verifyToken(token);
  assert.equal(decoded?.sub, 'user123');
  assert.equal(decoded?.role, 'student');

  // Tamper with payload
  const tampered = `${token.slice(0, -2)}xx`;
  assert.equal(verifyToken(tampered), null);

  // Expired token
  const expired = signToken({ sub: 'user123' }, '0s');
  assert.equal(verifyToken(expired), null);
});

test('Public user serializer strips private email, passwordHash, and hidden optional fields', () => {
  const rawUser = {
    _id: 'abc123',
    email: 'secret@nith.ac.in',
    passwordHash: 'argon2_super_secret',
    username: 'quantumfox',
    displayName: 'Quantum Fox',
    department: 'Material Science',
    academicYear: 'Third Year',
    pronouns: 'He/Him',
    isEmailVerified: true,
    role: 'student',
    privacySettings: {
      showDepartment: false,
      showPronouns: false,
    },
  };

  const pub = serializePublicUser(rawUser);
  assert.equal('email' in pub, false);
  assert.equal('passwordHash' in pub, false);
  assert.equal(pub.department, '');
  assert.equal(pub.academicYear, '');
  assert.equal(pub.pronouns, '');
  assert.equal(pub.username, 'quantumfox');
});

test('Anonymous post serializer hides author identity from public responses', () => {
  const rawPost = {
    _id: 'post1',
    authorId: {
      _id: 'secretUserId',
      username: 'real_handle',
      displayName: 'Real Handle',
      avatar: 'https://example.com/a.png',
      isEmailVerified: true,
    },
    title: 'Confession',
    content: 'Anonymous post content',
    categoryId: { _id: 'cat1', name: 'Confessions', slug: 'confessions', color: '#ec4899' },
    isAnonymous: true,
    upvotes: 5,
    downvotes: 1,
    commentsCount: 2,
    status: 'active',
  };

  const serialized = serializePost(rawPost, { currentUserId: 'anotherUser' });
  assert.equal(serialized.author.displayName, 'Anonymous NITHian');
  assert.equal(serialized.author.username, null);
  assert.equal('id' in serialized.author, false);
  assert.equal(serialized.isOwner, false);
  assert.equal(serialized.score, 4);

  // Author still sees isOwner=true so they can delete their own anonymous post
  const ownerView = serializePost(rawPost, { currentUserId: 'secretUserId' });
  assert.equal(ownerView.isOwner, true);
  assert.equal(ownerView.author.username, null);
});

test('Friendship normalizePair guarantees canonical order', () => {
  assert.deepEqual(normalizePair('zzz', 'aaa'), ['aaa', 'zzz']);
  assert.deepEqual(normalizePair('aaa', 'zzz'), ['aaa', 'zzz']);
});
