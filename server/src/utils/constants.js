export const RESERVED_USERNAMES = new Set([
  'admin',
  'administrator',
  'mod',
  'moderator',
  'nith',
  'nithcommons',
  'nith_commons',
  'official',
  'support',
  'help',
  'system',
  'root',
  'anonymous',
  'anonymous_nithian',
  'staff',
  'security',
  'api',
  'settings',
  'explore',
  'home',
  'login',
  'register',
  'messages',
  'friends',
  'notifications',
  'moderation',
]);

export const DEFAULT_FRIEND_LABELS = [
  'Bestie',
  'Close Friends',
  'Friends',
  'Acquaintances',
];

export const REPORT_REASONS = [
  'harassment',
  'impersonation',
  'hate_speech',
  'spam',
  'doxxing_private_info',
  'threats',
  'other',
];

export const DEFAULT_COMMUNITIES = [
  {
    name: 'Academics',
    slug: 'academics',
    description: 'Courses, labs, exams, professors, study notes, and branch tips.',
    icon: 'BookOpen',
    color: '#6366f1',
  },
  {
    name: 'Hostel Life',
    slug: 'hostel-life',
    description: 'Mess reviews, hostel stories, roommates, and late-night chai talk.',
    icon: 'Home',
    color: '#8b5cf6',
  },
  {
    name: 'Campus',
    slug: 'campus',
    description: 'Everything happening around NITH — greenery, food spots, and life on the hill.',
    icon: 'Trees',
    color: '#10b981',
  },
  {
    name: 'Placements',
    slug: 'placements',
    description: 'Interview prep, company experiences, resumes, and placement advice.',
    icon: 'Briefcase',
    color: '#f59e0b',
  },
  {
    name: 'Internships',
    slug: 'internships',
    description: 'Summer interns, research fellowships, off-campus referrals, and tips.',
    icon: 'Laptop',
    color: '#06b6d4',
  },
  {
    name: 'Confessions',
    slug: 'confessions',
    description: 'Anonymous campus confessions — keep it respectful and policy-compliant.',
    icon: 'Sparkles',
    color: '#ec4899',
  },
  {
    name: 'Relationships',
    slug: 'relationships',
    description: 'Friendships, advice, awkward moments, and heartfelt conversations.',
    icon: 'Heart',
    color: '#f43f5e',
  },
  {
    name: 'General Discussion',
    slug: 'general-discussion',
    description: 'Open discussions about anything on your mind.',
    icon: 'MessageSquare',
    color: '#64748b',
  },
  {
    name: 'Events',
    slug: 'events',
    description: 'Hill’ffair, Nimbus, workshops, hackathons, and club announcements.',
    icon: 'Calendar',
    color: '#a855f7',
  },
  {
    name: 'Technology',
    slug: 'technology',
    description: 'Coding, AI, open source, hardware builds, and project showcases.',
    icon: 'Cpu',
    color: '#3b82f6',
  },
  {
    name: 'Sports',
    slug: 'sports',
    description: 'Cricket, football, badminton, gym, inter-NIT prep, and match meetups.',
    icon: 'Trophy',
    color: '#22c55e',
  },
  {
    name: 'Suggestions',
    slug: 'suggestions',
    description: 'Ideas to improve NITH Commons and campus life.',
    icon: 'Lightbulb',
    color: '#eab308',
  },
];

export const DEPARTMENTS = [
  'Computer Science and Engineering',
  'Mathematics and Computing',
  'Electronics and Communication Engineering',
  'Electrical Engineering',
  'Mechanical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
  'Material Science and Engineering',
  'Engineering Physics',
  'Architecture',
  'Other',
];

export const ACADEMIC_YEARS = [
  'First Year',
  'Second Year',
  'Third Year',
  'Fourth Year',
  'Fifth Year',
  'Postgraduate / PhD',
];

export const PRONOUN_OPTIONS = [
  'He/Him',
  'She/Her',
  'They/Them',
  'He/They',
  'She/They',
  'Prefer not to say',
];

export const MAX_COMMENT_DEPTH = 4;
export const MAX_PAGINATION_LIMIT = 50;
