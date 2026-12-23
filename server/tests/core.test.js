import assert from 'node:assert/strict';
import test from 'node:test';
import { normalizePair } from '../src/models/Friendship.js';
import { isAllowedInstitutionalEmail } from '../src/utils/email.js';
import { signToken, verifyToken } from '../src/utils/jwt.js';
import { NIT_INSTITUTES, resolveNitFromEmail } from '../src/utils/nitDirectory.js';
import { serializePost, serializePublicUser } from '../src/utils/privacy.js';
import {
  canAccessCommunity,
  canInviteToCommunity,
  computeKickThreshold,
  getActiveRoomBan,
} from '../src/utils/roomAccess.js';

test('NIT domain validation accepts all 31 official NITs and rejects spoofs', () => {
  assert.equal(NIT_INSTITUTES.length, 31);

  assert.equal(resolveNitFromEmail('22bcs001@nith.ac.in')?.code, 'NITH');
  assert.equal(resolveNitFromEmail('student@nitt.edu')?.code, 'NITT');
  assert.equal(resolveNitFromEmail('coder@nitk.edu.in')?.code, 'NITK');
  assert.equal(resolveNitFromEmail('peer@student.nitw.ac.in')?.code, 'NITW');
  assert.equal(resolveNitFromEmail('USER@MNNIT.AC.IN')?.code, 'MNNIT');
  assert.equal(isAllowedInstitutionalEmail('lead@nitdelhi.ac.in'), true);

  // Spoofing / non-NIT attempts MUST be rejected
  assert.equal(isAllowedInstitutionalEmail('fake.nith.ac.in@gmail.com'), false);
  assert.equal(isAllowedInstitutionalEmail('attacker@nith.ac.in.evil.com'), false);
  assert.equal(isAllowedInstitutionalEmail('random@gmail.com'), false);
  assert.equal(isAllowedInstitutionalEmail('user@evilnith.ac.in'), false);
  assert.equal(isAllowedInstitutionalEmail('notanemail'), false);
  assert.equal(isAllowedInstitutionalEmail('bad email@nith.ac.in'), false);
});

test('JWT sign and verify round-trip works and rejects tampering or expiry', () => {
  const token = signToken({ sub: 'user123', role: 'student' }, '1h');
  const decoded = verifyToken(token);
  assert.equal(decoded?.sub, 'user123');
  assert.equal(decoded?.role, 'student');

  const tampered = `${token.slice(0, -2)}xx`;
  assert.equal(verifyToken(tampered), null);

  const expired = signToken({ sub: 'user123' }, '0s');
  assert.equal(verifyToken(expired), null);
});

test('Public user serializer strips private email/hash and respects showInstitute privacy', () => {
  const rawUser = {
    _id: 'abc123',
    email: 'secret@nith.ac.in',
    passwordHash: 'argon2_super_secret',
    username: 'quantumfox',
    displayName: 'Quantum Fox',
    instituteCode: 'NITH',
    instituteName: 'NIT Hamirpur',
    department: 'Material Science',
    academicYear: 'Third Year',
    pronouns: 'He/Him',
    isEmailVerified: true,
    role: 'student',
    privacySettings: {
      showDepartment: false,
      showPronouns: false,
      showInstitute: false,
    },
  };

  const hidden = serializePublicUser(rawUser);
  assert.equal('email' in hidden, false);
  assert.equal('passwordHash' in hidden, false);
  assert.equal(hidden.department, '');
  assert.equal(hidden.pronouns, '');
  assert.equal(hidden.instituteCode, '');
  assert.equal(hidden.instituteName, '');

  const visible = serializePublicUser({
    ...rawUser,
    privacySettings: { ...rawUser.privacySettings, showInstitute: true },
  });
  assert.equal(visible.instituteCode, 'NITH');
  assert.equal(visible.instituteName, 'NIT Hamirpur');
});

test('Anonymous post serializer hides author identity and NIT from public responses', () => {
  const rawPost = {
    _id: 'post1',
    authorId: {
      _id: 'secretUserId',
      username: 'real_handle',
      displayName: 'Real Handle',
      avatar: 'https://example.com/a.png',
      instituteCode: 'NITH',
      instituteName: 'NIT Hamirpur',
      isEmailVerified: true,
    },
    title: 'Confession',
    content: 'Anonymous post content',
    categoryId: { _id: 'cat1', name: 'Confessions', slug: 'confessions', color: '#a855f7', scope: 'common' },
    isAnonymous: true,
    upvotes: 5,
    downvotes: 1,
    commentsCount: 2,
    status: 'active',
  };

  const serialized = serializePost(rawPost, { currentUserId: 'anotherUser' });
  assert.equal(serialized.author.displayName, 'Anonymous NITian');
  assert.equal(serialized.author.username, null);
  assert.equal(serialized.author.instituteCode, '');
  assert.equal('id' in serialized.author, false);
  assert.equal(serialized.isOwner, false);
  assert.equal(serialized.score, 4);

  const ownerView = serializePost(rawPost, { currentUserId: 'secretUserId' });
  assert.equal(ownerView.isOwner, true);
  assert.equal(ownerView.author.username, null);
});

test('Friendship normalizePair guarantees canonical order', () => {
  assert.deepEqual(normalizePair('zzz', 'aaa'), ['aaa', 'zzz']);
  assert.deepEqual(normalizePair('aaa', 'zzz'), ['aaa', 'zzz']);
});

test('Room access control enforces campus guest invites and personal room privacy', () => {
  const nithUser = { _id: 'u1', instituteCode: 'NITH' };
  const nittGuest = { _id: 'u2', instituteCode: 'NITT' };
  const outsider = { _id: 'u3', instituteCode: 'NITK' };

  const campusRoom = {
    scope: 'campus',
    allowedInstituteCode: 'NITH',
    members: ['u2'], // u2 is an invited guest from NIT Trichy
  };
  assert.equal(canAccessCommunity(campusRoom, nithUser), true);
  assert.equal(canAccessCommunity(campusRoom, nittGuest), true);
  assert.equal(canAccessCommunity(campusRoom, outsider), false);
  // Only native NITH student can invite more guests to NITH Room
  assert.equal(canInviteToCommunity(campusRoom, nithUser), true);
  assert.equal(canInviteToCommunity(campusRoom, nittGuest), false);

  const personalRoom = {
    scope: 'personal',
    ownerId: 'u1',
    members: ['u1', 'u2'],
  };
  assert.equal(canAccessCommunity(personalRoom, nithUser), true);
  assert.equal(canAccessCommunity(personalRoom, nittGuest), true);
  assert.equal(canAccessCommunity(personalRoom, outsider), false);
  assert.equal(canInviteToCommunity(personalRoom, nittGuest), true);
  assert.equal(canInviteToCommunity(personalRoom, outsider), false);
});

test('20% vote-to-remove threshold and 3-day room ban enforce cooldown properly', () => {
  assert.equal(computeKickThreshold(5), 1);   // ceil(5 * 0.2) = 1
  assert.equal(computeKickThreshold(10), 2);  // ceil(10 * 0.2) = 2
  assert.equal(computeKickThreshold(12), 3);  // ceil(12 * 0.2) = 3
  assert.equal(computeKickThreshold(25), 5);  // ceil(25 * 0.2) = 5

  const now = new Date('2026-12-23T12:00:00Z');
  const futureBan = new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000);
  const expiredBan = new Date(now.getTime() - 1000);

  const bannedNativeRoom = {
    scope: 'campus',
    allowedInstituteCode: 'NITH',
    members: [],
    bannedMembers: [{ userId: 'u1', bannedUntil: futureBan }],
  };
  const nithUser = { _id: 'u1', instituteCode: 'NITH' };
  // Active 3-day ban overrides even native campus access & inviting!
  assert.ok(getActiveRoomBan(bannedNativeRoom, 'u1', now));
  assert.equal(canAccessCommunity(bannedNativeRoom, nithUser, now), false);
  assert.equal(canInviteToCommunity(bannedNativeRoom, nithUser, now), false);

  const expiredBanRoom = {
    ...bannedNativeRoom,
    bannedMembers: [{ userId: 'u1', bannedUntil: expiredBan }],
  };
  assert.equal(getActiveRoomBan(expiredBanRoom, 'u1', now), null);
  assert.equal(canAccessCommunity(expiredBanRoom, nithUser, now), true);
});
