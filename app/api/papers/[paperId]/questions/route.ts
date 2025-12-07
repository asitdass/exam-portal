import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { Question } from '@/lib/models/Question';
import { Paper } from '@/lib/models/Paper';
import { canAccessPaper } from '@/lib/utils/enrollment';
import dbConnect from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { paperId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();

    // Check access
    const hasAccess = await canAccessPaper(session.user.id, params.paperId);
    if (!hasAccess) {
      return NextResponse.json({ error: 'Access denied' }, { status: 403 });
    }

    // Get paper to verify it exists
    const paper = await Paper.findOne({ paperId: params.paperId, isActive: true });
    if (!paper) {
      return NextResponse.json({ error: 'Paper not found' }, { status: 404 });
    }

    // Get questions (without correct answers for security)
    const questions = await Question.find({ examId: params.paperId })
      .select('-correctOption')
      .sort({ subject: 1 });

    return NextResponse.json({ questions, paper });
  } catch (error) {
    console.error('Error fetching questions:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

