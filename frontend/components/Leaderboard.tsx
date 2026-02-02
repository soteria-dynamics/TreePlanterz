'use client';

import { useState, useEffect } from 'react';
import { api, LeaderboardEntry } from '@/lib/api';

type TimePeriod = 'daily' | 'weekly' | 'monthly' | 'all-time';

export default function Leaderboard() {
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [period, setPeriod] = useState<TimePeriod>('all-time');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      setLoading(true);
      try {
        const data = await api.getLeaderboard(period);
        setEntries(data.entries);
      } catch (error) {
        console.error('Failed to fetch leaderboard:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();
  }, [period]);

  return (
    <div className="card">
      <h2 className="text-2xl font-semibold text-forest-700 mb-4">
        🏆 Leaderboard
      </h2>

      {/* Time period filters */}
      <div className="flex gap-2 mb-4 flex-wrap">
        {(['daily', 'weekly', 'monthly', 'all-time'] as TimePeriod[]).map((p) => (
          <button
            key={p}
            onClick={() => setPeriod(p)}
            className={`px-3 py-1 rounded-lg text-sm font-medium transition-colors ${
              period === p
                ? 'bg-forest-600 text-white'
                : 'bg-earth-100 text-earth-700 hover:bg-earth-200'
            }`}
          >
            {p.charAt(0).toUpperCase() + p.slice(1).replace('-', ' ')}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="text-center py-8">
          <p className="text-earth-600">Loading rankings...</p>
        </div>
      ) : entries.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-earth-600">No entries yet. Be the first to plant!</p>
        </div>
      ) : (
        <div className="space-y-2">
          {entries.slice(0, 10).map((entry) => (
            <div
              key={entry.rank}
              className="flex items-center justify-between p-3 bg-earth-50 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <span className="text-2xl font-bold text-forest-700 w-8">
                  {entry.rank}
                </span>
                <span className="font-medium text-earth-800">
                  {entry.planterName}
                </span>
              </div>
              <div className="text-right">
                <span className="text-lg font-semibold text-forest-600">
                  {entry.totalTrees.toLocaleString()}
                </span>
                <span className="text-sm text-earth-600 ml-1">trees</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
