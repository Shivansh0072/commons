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

export const SUGGESTED_INTERESTS = [
  'Coding',
  'Web Dev',
  'AI',
  'Open Source',
  'Robotics',
  'Music',
  'Photography',
  'Trekking',
  'Gaming',
  'Chess',
  'Cricket',
  'Football',
  'Design',
  'Movies',
  'Books',
  'Fitness',
  'Coffee',
  'Debate',
];

export const REPORT_REASONS = [
  { value: 'harassment', label: 'Harassment or bullying' },
  { value: 'impersonation', label: 'Impersonation' },
  { value: 'hate_speech', label: 'Hate or discriminatory content' },
  { value: 'spam', label: 'Spam or malicious links' },
  { value: 'doxxing_private_info', label: 'Sharing private student info' },
  { value: 'threats', label: 'Threatening behavior' },
  { value: 'other', label: 'Other policy violation' },
];

export const AVATAR_GRADIENTS = [
  'from-indigo-500 to-violet-600',
  'from-cyan-500 to-blue-600',
  'from-emerald-500 to-teal-600',
  'from-fuchsia-500 to-pink-600',
  'from-amber-500 to-orange-600',
  'from-rose-500 to-red-600',
];

export function getAvatarGradient(seed = 'nith'): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) {
    hash = (hash * 31 + seed.charCodeAt(i)) % AVATAR_GRADIENTS.length;
  }
  return AVATAR_GRADIENTS[Math.abs(hash) % AVATAR_GRADIENTS.length];
}
