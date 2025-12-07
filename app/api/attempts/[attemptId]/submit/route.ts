import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { Attempt } from '@/lib/models/Attempt';
import { updateAttemptScore } from '@/lib/utils/scoring';
import { updateLeaderboard } from '@/lib/utils/leaderboard';
import dbConnect from '@/lib/db';

export async function POST(
  request: NextRequest,
  { params }: { params: { attemptId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const attempt = await Attempt.findById(params.attemptId);

    if (!attempt) {
      return NextResponse.json({ error: 'Attempt not found' }, { status: 404 });
    }

    if (attempt.studentId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (attempt.isSubmitted) {
      return NextResponse.json({ error: 'Attempt already submitted' }, { status: 400 });
    }

    // Submit the attempt
    attempt.isSubmitted = true;
    attempt.submittedAt = new Date();
    attempt.endTime = new Date();
    await attempt.save();

    // Calculate score
    await updateAttemptScore(attempt._id.toString());

    // Refresh attempt to get updated score
    const updatedAttempt = await Attempt.findById(params.attemptId);
    if (!updatedAttempt) {
      return NextResponse.json({ error: 'Attempt not found after update' }, { status: 404 });
    }

    // Update leaderboard
    await updateLeaderboard(
      attempt.paperId,
      attempt.studentId,
      attempt._id.toString(),
      updatedAttempt.score
    );

    return NextResponse.json({
      message: 'Attempt submitted successfully',
      attempt: updatedAttempt,
    });
  } catch (error) {
    console.error('Error submitting attempt:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

