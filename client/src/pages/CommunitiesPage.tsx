import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Hash } from 'lucide-react';
import { api } from '../services/api';
import type { Community } from '../types';
import { AppLayout } from '../components/layout/AppLayout';
import { LoadingSpinner } from '../components/ui';

export function CommunitiesPage() {
  const [communities, setCommunities] = useState<Community[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/communities')
      .then(({ data }) => setCommunities(data.communities || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppLayout fullWidth>
      <div className="max-w-5xl space-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight flex items-center gap-2">
            <Hash className="w-6 h-6 text-brand-500" /> Campus Communities
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Browse topic-based spaces across academics, placements, hostel life, and more.
          </p>
        </div>

        {loading ? (
          <LoadingSpinner />
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {communities.map((c) => (
              <Link
                key={c.id}
                to={`/community/${c.slug}`}
                className="card-hover p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between">
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm"
                      style={{ backgroundColor: `${c.color}22`, color: c.color }}
                    >
                      {c.name.slice(0, 2).toUpperCase()}
                    </div>
                    <span className="text-xs font-medium text-slate-400">
                      {c.postsCount} {c.postsCount === 1 ? 'post' : 'posts'}
                    </span>
                  </div>
                  <h2 className="font-bold text-base">{c.name}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                    {c.description}
                  </p>
                </div>
                <span className="text-xs font-semibold text-brand-500">Open feed →</span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
