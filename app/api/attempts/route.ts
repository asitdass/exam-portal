import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { Attempt } from '@/lib/models/Attempt';
import { Paper } from '@/lib/models/Paper';
import { canAccessPaper } from '@/lib/utils/enrollment';
import dbConnect from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const paperId = searchParams.get('paperId');

    await dbConnect();

    const query: any = { studentId: session.user.id };
    if (paperId) {
      query.paperId = paperId;
    }

    const attempts = await Attempt.find(query)
      .sort({ createdAt: -1 })
      .limit(50);

    return NextResponse.json({ attempts });
  } catch (error) {
    console.error('Error fetching attempts:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { paperId } = await request.json();

    if (!paperId) {
      return NextResponse.json({ error: 'paperId is required' }, { status: 400 });
    }

    await dbConnect();

    // Check access
    const hasAccess = await canAccessPaper(session.user.id, paperId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Get paper details
    const paper = await Paper.findOne({ paperId, isActive: true });
    if (!paper) {
      return NextResponse.json({ error: 'Paper not found' }, { status: 404 });
    }

    // Check existing attempts for this paper
    const existingAttempts = await Attempt.find({
      studentId: session.user.id,
      paperId,
      isSubmitted: true,
    });

    // For full access, check if max attempts reached
    if (existingAttempts.length >= 3) {
      return NextResponse.json(
        { error: 'Maximum attempts (3) reached for this paper' },
        { status: 400 }
      );
    }

    // Get questions for this paper
    const { Question } = await import('@/lib/models/Question');
    const questions = await Question.find({ examId: paperId });

    // Create attempt with initial answers
    const attemptNumber = existingAttempts.length + 1;
    const answers = questions.map((q) => ({
      questionId: q._id,
      status: 'not_visited',
      timeSpent: 0,
    }));

    const attempt = await Attempt.create({
      studentId: session.user.id,
      paperId,
      paperType: paper.paperType,
      attemptNumber,
      startTime: new Date(),
      answers,
      isSubmitted: false,
      score: 0,
      totalMarks: questions.length * paper.markingScheme.correct,
    });

    return NextResponse.json({ attempt });
  } catch (error) {
    console.error('Error creating attempt:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

