import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { Attempt } from '@/lib/models/Attempt';
import dbConnect from '@/lib/db';

export async function GET(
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

    return NextResponse.json({ attempt });
  } catch (error) {
    console.error('Error fetching attempt:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: { attemptId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { answers } = await request.json();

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

    // Update answers
    if (answers) {
      attempt.answers = answers;
    }

    await attempt.save();

    return NextResponse.json({ attempt });
  } catch (error) {
    console.error('Error updating attempt:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

