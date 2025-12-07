import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { checkEnrollment } from '@/lib/utils/enrollment';
import dbConnect from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { examType: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const enrollmentType = await checkEnrollment(session.user.id, params.examType);

    return NextResponse.json({
      examType: params.examType,
      enrollmentType,
    });
  } catch (error) {
    console.error('Error checking enrollment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

