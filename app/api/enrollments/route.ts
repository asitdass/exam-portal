import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { User } from '@/lib/models/User';
import dbConnect from '@/lib/db';

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    return NextResponse.json({ enrollments: user.enrollments });
  } catch (error) {
    console.error('Error fetching enrollments:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.email) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { examType, enrollmentType, paymentId, paymentAmount } = await request.json();

    if (!examType || !enrollmentType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    await dbConnect();
    const user = await User.findOne({ email: session.user.email });
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if already enrolled
    const existingEnrollment = user.enrollments.find(e => e.examType === examType);
    if (existingEnrollment) {
      // If upgrading from free to full
      if (existingEnrollment.enrollmentType === 'free' && enrollmentType === 'full') {
        existingEnrollment.enrollmentType = 'full';
        if (paymentId) existingEnrollment.paymentId = paymentId;
        if (paymentAmount) existingEnrollment.paymentAmount = paymentAmount;
        existingEnrollment.paymentDate = new Date();
        await user.save();
        return NextResponse.json({ message: 'Enrollment upgraded', enrollment: existingEnrollment });
      }
      return NextResponse.json({ error: 'Already enrolled' }, { status: 400 });
    }

    // Create new enrollment
    const enrollment = {
      examType,
      enrollmentType,
      enrolledAt: new Date(),
      ...(paymentId && { paymentId }),
      ...(paymentAmount && { paymentAmount }),
      ...(paymentAmount && { paymentDate: new Date() }),
    };

    user.enrollments.push(enrollment);
    await user.save();

    return NextResponse.json({ message: 'Enrollment successful', enrollment });
  } catch (error) {
    console.error('Error creating enrollment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

