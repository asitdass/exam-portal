import mongoose, { Schema, Document, Model } from 'mongoose';

export interface ILeaderboard extends Document {
  paperId: string; // Paper._id
  userId: string; // User._id
  bestScore: number;
  bestAttemptId: mongoose.Types.ObjectId; // Attempt._id
  totalAttempts: number;
  rank?: number; // Calculated dynamically or cached
  lastUpdated: Date;
}

const LeaderboardSchema = new Schema<ILeaderboard>({
  paperId: { type: String, required: true },
  userId: { type: String, required: true },
  bestScore: { type: Number, required: true },
  bestAttemptId: { type: mongoose.Schema.Types.ObjectId, ref: 'Attempt' },
  totalAttempts: { type: Number, default: 0 },
  rank: { type: Number },
  lastUpdated: { type: Date, default: Date.now }
});

LeaderboardSchema.index({ paperId: 1, bestScore: -1 });
LeaderboardSchema.index({ paperId: 1, userId: 1 }, { unique: true });

export const Leaderboard: Model<ILeaderboard> = mongoose.models.Leaderboard || mongoose.model('Leaderboard', LeaderboardSchema);

