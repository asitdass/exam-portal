'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trophy, Medal, Award } from 'lucide-react';

export default function LeaderboardPage({ params }: { params: { paperId: string } }) {
  const router = useRouter();
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [userRank, setUserRank] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchLeaderboard() {
      try {
        const res = await fetch(`/api/leaderboard/${params.paperId}`);
        if (res.ok) {
          const data = await res.json();
          setLeaderboard(data.leaderboard || []);
          setUserRank(data.userRank);
        }
      } catch (error) {
        console.error('Error fetching leaderboard:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchLeaderboard();
  }, [params.paperId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-zinc-600 dark:text-zinc-400">Loading leaderboard...</div>
      </div>
    );
  }

  const getRankIcon = (rank: number) => {
    if (rank === 1) return <Trophy className="w-6 h-6 text-yellow-500" />;
    if (rank === 2) return <Medal className="w-6 h-6 text-gray-400" />;
    if (rank === 3) return <Award className="w-6 h-6 text-amber-600" />;
    return null;
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-8">
            Leaderboard
          </h1>

          {userRank && (
            <div className="mb-6 p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
              <div className="text-sm text-blue-700 dark:text-blue-300 mb-1">Your Rank</div>
              <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                #{userRank}
              </div>
            </div>
          )}

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-zinc-200 dark:border-zinc-800">
                  <th className="text-left py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-50">
                    Rank
                  </th>
                  <th className="text-left py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-50">
                    Name
                  </th>
                  <th className="text-right py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-50">
                    Best Score
                  </th>
                  <th className="text-right py-3 px-4 font-semibold text-zinc-900 dark:text-zinc-50">
                    Attempts
                  </th>
                </tr>
              </thead>
              <tbody>
                {leaderboard.map((entry, index) => (
                  <tr
                    key={entry.userId}
                    className={`border-b border-zinc-200 dark:border-zinc-800 ${
                      userRank === entry.rank
                        ? 'bg-blue-50 dark:bg-blue-900/20'
                        : 'hover:bg-zinc-50 dark:hover:bg-zinc-800'
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        {getRankIcon(entry.rank || index + 1)}
                        <span className="font-medium text-zinc-900 dark:text-zinc-50">
                          {entry.rank || index + 1}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {entry.userImage && (
                          <img
                            src={entry.userImage}
                            alt={entry.userName}
                            className="w-8 h-8 rounded-full"
                          />
                        )}
                        <span className="text-zinc-900 dark:text-zinc-50">
                          {entry.userName || 'Anonymous'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-4 text-right font-semibold text-zinc-900 dark:text-zinc-50">
                      {entry.bestScore}
                    </td>
                    <td className="py-3 px-4 text-right text-zinc-600 dark:text-zinc-400">
                      {entry.totalAttempts}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {leaderboard.length === 0 && (
            <div className="text-center py-12 text-zinc-600 dark:text-zinc-400">
              No entries yet. Be the first to attempt this paper!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

