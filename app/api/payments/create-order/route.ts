import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { Exam } from '@/lib/models/Exam';
import { createPaymentOrder } from '@/lib/utils/payment';
import dbConnect from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { examType } = await request.json();

    if (!examType) {
      return NextResponse.json({ error: 'examType is required' }, { status: 400 });
    }

    await dbConnect();
    const exam = await Exam.findOne({ examType, isActive: true });

    if (!exam) {
      return NextResponse.json({ error: 'Exam not found' }, { status: 404 });
    }

    const order = await createPaymentOrder(examType, exam.price, session.user.id);

    return NextResponse.json({ order });
  } catch (error) {
    console.error('Error creating payment order:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

