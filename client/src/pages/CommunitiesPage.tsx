import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Building2, Globe, Lock } from 'lucide-react';
import { api } from '../services/api';
import type { Community } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { LoadingSpinner } from '../components/ui';

export function CommunitiesPage() {
  const [communities, setCommunities] = useState<Community[]>([]);
  const [myCampusCode, setMyCampusCode] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/communities')
      .then(({ data }) => {
        setCommunities(data.communities || []);
        setMyCampusCode(data.myCampusCode || null);
      })
      .finally(() => setLoading(false));
  }, []);

  const myCampusRoom = communities.find(
    (c) => c.scope === 'campus' && c.canAccess && c.allowedInstituteCode === myCampusCode
  );
  const commonPools = communities.filter((c) => c.scope !== 'campus');
  const otherCampusRooms = communities.filter(
    (c) => c.scope === 'campus' && !c.canAccess
  );

  return (
    <AppLayout fullWidth>
      <div className="max-w-5xl space-y-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Rooms & Common Pools</h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Your private campus room is verified exclusively for your NIT. Common pools connect all 31 NITs across India.
          </p>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <>
            {/* 1. My Exclusive Campus Room */}
            {myCampusRoom && (
              <section className="space-y-3">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <Building2 className="w-4 h-4 text-sky-600 dark:text-sky-400" />
                  Your Exclusive Campus Room
                </h2>
                <Link
                  to={`/community/${myCampusRoom.slug}`}
                  className="card-hover p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-sky-500/25"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-sky-500/12 text-sky-700 dark:text-sky-300 border border-sky-500/20">
                        {myCampusRoom.allowedInstituteCode} ONLY
                      </span>
                      <span className="text-xs text-slate-400">
                        {myCampusRoom.postsCount} discussions
                      </span>
                    </div>
                    <h3 className="text-xl font-bold">{myCampusRoom.name}</h3>
                    <p className="text-sm text-slate-500 dark:text-slate-400">
                      {myCampusRoom.description}
                    </p>
                  </div>
                  <span className="btn-primary text-xs shrink-0">Enter Room →</span>
                </Link>
              </section>
            )}

            {/* 2. Inter-NIT Common Pools */}
            <section className="space-y-3">
              <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                Inter-NIT Common Pools (All 31 NITs)
              </h2>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {commonPools.map((c) => (
                  <Link
                    key={c.id}
                    to={`/community/${c.slug}`}
                    className="card-hover p-5 flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-xs border border-black/5 dark:border-white/10"
                          style={{ backgroundColor: `${c.color}1E`, color: c.color }}
                        >
                          {c.name.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="text-xs font-medium text-slate-400">
                          {c.postsCount} {c.postsCount === 1 ? 'post' : 'posts'}
                        </span>
                      </div>
                      <h3 className="font-bold text-base">{c.name}</h3>
                      <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                        {c.description}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-sky-600 dark:text-sky-400">
                      Join pool →
                    </span>
                  </Link>
                ))}
              </div>
            </section>

            {/* 3. Other NIT Campus Rooms (Locked) */}
            {otherCampusRooms.length > 0 && (
              <section className="space-y-3">
                <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-500 flex items-center gap-2">
                  <Lock className="w-4 h-4 text-slate-400" />
                  Other NIT Campus Rooms ({otherCampusRooms.length} Verified Only)
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                  {otherCampusRooms.map((c) => (
                    <div
                      key={c.id}
                      className="card p-4 flex items-center justify-between gap-3 opacity-70"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-semibold truncate">{c.name}</p>
                        <p className="text-[11px] font-mono text-slate-400">
                          {c.allowedInstituteCode} email required
                        </p>
                      </div>
                      <span className="p-2 rounded-xl bg-slate-500/10 text-slate-400 shrink-0">
                        <Lock className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
      </div>
    </AppLayout>
  );
}
