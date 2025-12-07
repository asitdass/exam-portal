import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { verifyPayment } from '@/lib/utils/payment';
import { User } from '@/lib/models/User';
import dbConnect from '@/lib/db';

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { paymentId, orderId, signature, examType, amount } = await request.json();

    if (!paymentId || !orderId || !signature || !examType) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    // Verify payment
    const isValid = await verifyPayment(paymentId, orderId, signature);

    if (!isValid) {
      return NextResponse.json({ error: 'Payment verification failed' }, { status: 400 });
    }

    // Update user enrollment
    await dbConnect();
    const user = await User.findById(session.user.id);
    if (!user) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    // Check if already enrolled
    const existingEnrollment = user.enrollments.find(e => e.examType === examType);
    if (existingEnrollment) {
      // Upgrade to full access
      existingEnrollment.enrollmentType = 'full';
      existingEnrollment.paymentId = paymentId;
      existingEnrollment.paymentAmount = amount;
      existingEnrollment.paymentDate = new Date();
    } else {
      // Create new full access enrollment
      user.enrollments.push({
        examType,
        enrollmentType: 'full',
        enrolledAt: new Date(),
        paymentId,
        paymentAmount: amount,
        paymentDate: new Date(),
      });
    }

    await user.save();

    return NextResponse.json({
      message: 'Payment verified and enrollment updated',
      enrollment: existingEnrollment || user.enrollments[user.enrollments.length - 1],
    });
  } catch (error) {
    console.error('Error verifying payment:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

