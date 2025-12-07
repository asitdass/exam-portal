import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { getLeaderboard, getUserRank } from '@/lib/utils/leaderboard';
import { User } from '@/lib/models/User';
import dbConnect from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { paperId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '100');

    await dbConnect();

    // Get leaderboard
    const leaderboard = await getLeaderboard(params.paperId, limit);

    // Populate user details
    const leaderboardWithUsers = await Promise.all(
      leaderboard.map(async (entry) => {
        const user = await User.findById(entry.userId).select('name email image');
        return {
          rank: entry.rank,
          userId: entry.userId,
          userName: user?.name || 'Anonymous',
          userEmail: user?.email,
          userImage: user?.image,
          bestScore: entry.bestScore,
          totalAttempts: entry.totalAttempts,
          lastUpdated: entry.lastUpdated,
        };
      })
    );

    // Get user's rank if logged in
    let userRank = null;
    if (session?.user?.id) {
      userRank = await getUserRank(params.paperId, session.user.id);
    }

    return NextResponse.json({
      leaderboard: leaderboardWithUsers,
      userRank,
    });
  } catch (error) {
    console.error('Error fetching leaderboard:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

