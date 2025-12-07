import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { getAvailablePapers } from '@/lib/utils/enrollment';
import dbConnect from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const examType = searchParams.get('examType');

    if (!examType) {
      return NextResponse.json({ error: 'examType is required' }, { status: 400 });
    }

    await dbConnect();
    const papers = await getAvailablePapers(session.user.id, examType);

    return NextResponse.json({ papers });
  } catch (error) {
    console.error('Error fetching papers:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

