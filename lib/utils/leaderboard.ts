import { Leaderboard } from '../models/Leaderboard';
import { Attempt } from '../models/Attempt';
import dbConnect from '../db';

export async function updateLeaderboard(paperId: string, userId: string, attemptId: string, score: number): Promise<void> {
  await dbConnect();

  // Get user's existing leaderboard entry
  let leaderboardEntry = await Leaderboard.findOne({ paperId, userId });

  if (!leaderboardEntry || score > leaderboardEntry.bestScore) {
    // Update or create leaderboard entry
    await Leaderboard.findOneAndUpdate(
      { paperId, userId },
      {
        paperId,
        userId,
        bestScore: score,
        bestAttemptId: attemptId,
        $inc: { totalAttempts: leaderboardEntry ? 0 : 1 },
        lastUpdated: new Date()
      },
      { upsert: true, new: true }
    );

    // Update total attempts if this is a new attempt
    if (leaderboardEntry) {
      await Leaderboard.findOneAndUpdate(
        { paperId, userId },
        { $inc: { totalAttempts: 1 } }
      );
    }
  } else {
    // Just increment attempts
    await Leaderboard.findOneAndUpdate(
      { paperId, userId },
      { $inc: { totalAttempts: 1 } }
    );
  }

  // Recalculate ranks for this paper
  await recalculateRanks(paperId);
}

export async function recalculateRanks(paperId: string): Promise<void> {
  await dbConnect();

  // Get all entries sorted by best score (descending)
  const entries = await Leaderboard.find({ paperId })
    .sort({ bestScore: -1, lastUpdated: 1 })
    .exec();

  // Update ranks
  for (let i = 0; i < entries.length; i++) {
    await Leaderboard.findByIdAndUpdate(entries[i]._id, { rank: i + 1 });
  }
}

export async function getLeaderboard(paperId: string, limit: number = 100) {
  await dbConnect();

  return await Leaderboard.find({ paperId })
    .sort({ bestScore: -1, lastUpdated: 1 })
    .limit(limit)
    .populate('userId', 'name email image')
    .exec();
}

export async function getUserRank(paperId: string, userId: string): Promise<number | null> {
  await dbConnect();

  const entry = await Leaderboard.findOne({ paperId, userId });
  return entry?.rank || null;
}

