import { NextResponse } from 'next/server';
import { Exam } from '@/lib/models/Exam';
import dbConnect from '@/lib/db';

export async function GET() {
  try {
    await dbConnect();
    const exams = await Exam.find({ isActive: true });
    return NextResponse.json({ exams });
  } catch (error) {
    console.error('Error fetching exams:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

