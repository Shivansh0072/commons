/**
 * Official directory of all 31 National Institutes of Technology (NITs) in India.
 *
 * Used strictly on the server to:
 * 1. Verify that a registering email belongs to a real NIT institutional domain
 *    (exact match or subdomain of an official domain — blocks spoofs like `nith.ac.in@gmail.com`).
 * 2. Derive the user's immutable verified `instituteCode` and `instituteName`.
 * 3. Seed exclusive campus-only rooms (e.g. `nit-hamirpur` → only `@nith.ac.in`).
 */

export const NIT_INSTITUTES = [
  { code: 'NITH', name: 'NIT Hamirpur', slug: 'nit-hamirpur', state: 'Himachal Pradesh', domains: ['nith.ac.in'], color: '#0ea5e9' },
  { code: 'NITT', name: 'NIT Tiruchirappalli', slug: 'nit-trichy', state: 'Tamil Nadu', domains: ['nitt.edu'], color: '#2563eb' },
  { code: 'NITK', name: 'NITK Surathkal', slug: 'nitk-surathkal', state: 'Karnataka', domains: ['nitk.edu.in'], color: '#0284c7' },
  { code: 'NITR', name: 'NIT Rourkela', slug: 'nit-rourkela', state: 'Odisha', domains: ['nitrkl.ac.in'], color: '#10b981' },
  { code: 'NITW', name: 'NIT Warangal', slug: 'nit-warangal', state: 'Telangana', domains: ['nitw.ac.in'], color: '#6366f1' },
  { code: 'MNNIT', name: 'MNNIT Allahabad', slug: 'mnnit-allahabad', state: 'Uttar Pradesh', domains: ['mnnit.ac.in'], color: '#f59e0b' },
  { code: 'MNIT', name: 'MNIT Jaipur', slug: 'mnit-jaipur', state: 'Rajasthan', domains: ['mnit.ac.in'], color: '#d97706' },
  { code: 'NITC', name: 'NIT Calicut', slug: 'nit-calicut', state: 'Kerala', domains: ['nitc.ac.in'], color: '#14b8a6' },
  { code: 'VNIT', name: 'VNIT Nagpur', slug: 'vnit-nagpur', state: 'Maharashtra', domains: ['vnit.ac.in'], color: '#8b5cf6' },
  { code: 'NITDGP', name: 'NIT Durgapur', slug: 'nit-durgapur', state: 'West Bengal', domains: ['nitdgp.ac.in'], color: '#3b82f6' },
  { code: 'SVNIT', name: 'SVNIT Surat', slug: 'svnit-surat', state: 'Gujarat', domains: ['svnit.ac.in'], color: '#06b6d4' },
  { code: 'NITJSR', name: 'NIT Jamshedpur', slug: 'nit-jamshedpur', state: 'Jharkhand', domains: ['nitjsr.ac.in'], color: '#22c55e' },
  { code: 'NITKKR', name: 'NIT Kurukshetra', slug: 'nit-kurukshetra', state: 'Haryana', domains: ['nitkkr.ac.in'], color: '#ef4444' },
  { code: 'MANIT', name: 'MANIT Bhopal', slug: 'manit-bhopal', state: 'Madhya Pradesh', domains: ['manit.ac.in'], color: '#a855f7' },
  { code: 'NITS', name: 'NIT Silchar', slug: 'nit-silchar', state: 'Assam', domains: ['nits.ac.in'], color: '#0d9488' },
  { code: 'NITA', name: 'NIT Agartala', slug: 'nit-agartala', state: 'Tripura', domains: ['nita.ac.in'], color: '#ec4899' },
  { code: 'NITP', name: 'NIT Patna', slug: 'nit-patna', state: 'Bihar', domains: ['nitp.ac.in'], color: '#64748b' },
  { code: 'NITJ', name: 'NIT Jalandhar', slug: 'nit-jalandhar', state: 'Punjab', domains: ['nitj.ac.in'], color: '#f97316' },
  { code: 'NITRR', name: 'NIT Raipur', slug: 'nit-raipur', state: 'Chhattisgarh', domains: ['nitrr.ac.in'], color: '#10b981' },
  { code: 'NITSRI', name: 'NIT Srinagar', slug: 'nit-srinagar', state: 'Jammu & Kashmir', domains: ['nitsri.ac.in'], color: '#0ea5e9' },
  { code: 'NITG', name: 'NIT Goa', slug: 'nit-goa', state: 'Goa', domains: ['nitgoa.ac.in', 'nitg.ac.in'], color: '#06b6d4' },
  { code: 'NITUK', name: 'NIT Uttarakhand', slug: 'nit-uttarakhand', state: 'Uttarakhand', domains: ['nituk.ac.in'], color: '#16a34a' },
  { code: 'NITPY', name: 'NIT Puducherry', slug: 'nit-puducherry', state: 'Puducherry', domains: ['nitpy.ac.in'], color: '#3b82f6' },
  { code: 'NITM', name: 'NIT Meghalaya', slug: 'nit-meghalaya', state: 'Meghalaya', domains: ['nitm.ac.in'], color: '#059669' },
  { code: 'NITMN', name: 'NIT Manipur', slug: 'nit-manipur', state: 'Manipur', domains: ['nitmanipur.ac.in'], color: '#8b5cf6' },
  { code: 'NITMZ', name: 'NIT Mizoram', slug: 'nit-mizoram', state: 'Mizoram', domains: ['nitmz.ac.in'], color: '#14b8a6' },
  { code: 'NITNL', name: 'NIT Nagaland', slug: 'nit-nagaland', state: 'Nagaland', domains: ['nitnagaland.ac.in'], color: '#f43f5e' },
  { code: 'NITSKM', name: 'NIT Sikkim', slug: 'nit-sikkim', state: 'Sikkim', domains: ['nitsikkim.ac.in'], color: '#0ea5e9' },
  { code: 'NITAP', name: 'NIT Arunachal Pradesh', slug: 'nit-arunachal', state: 'Arunachal Pradesh', domains: ['nitap.ac.in'], color: '#22c55e' },
  { code: 'NITANDHRA', name: 'NIT Andhra Pradesh', slug: 'nit-andhra', state: 'Andhra Pradesh', domains: ['nitandhra.ac.in'], color: '#eab308' },
  { code: 'NITD', name: 'NIT Delhi', slug: 'nit-delhi', state: 'Delhi', domains: ['nitdelhi.ac.in'], color: '#2563eb' },
];

export const NIT_BY_CODE = new Map(NIT_INSTITUTES.map((n) => [n.code, n]));

/**
 * Matches an email strictly against the official 31 NIT domain directory.
 * Returns the NIT institute metadata object if valid, or `null` if rejected.
 */
export function resolveNitFromEmail(email) {
  if (typeof email !== 'string') return null;
  const normalized = email.trim().toLowerCase();
  const parts = normalized.split('@');
  if (parts.length !== 2) return null;

  const [localPart, domainPart] = parts;
  if (!localPart || !domainPart) return null;
  if (!/^[a-z0-9._%+-]+$/i.test(localPart)) return null;

  for (const inst of NIT_INSTITUTES) {
    for (const d of inst.domains) {
      if (domainPart === d || domainPart.endsWith(`.${d}`)) {
        return inst;
      }
    }
  }
  return null;
}

export function buildCampusCommunities() {
  return NIT_INSTITUTES.map((inst) => ({
    name: `${inst.name} Room`,
    slug: inst.slug,
    description: `Exclusive campus room verified only for ${inst.name} (${inst.state}) students.`,
    icon: 'Building2',
    color: inst.color,
    scope: 'campus',
    allowedInstituteCode: inst.code,
  }));
}
