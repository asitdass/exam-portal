import { NextResponse } from 'next/server';
import dbConnect from '@/lib/db';

export async function GET() {
  try {
    await dbConnect();
    return NextResponse.json({ status: "✅ SUCCESS", message: "Connected to MongoDB successfully!" });
  } catch (error: any) {
    console.error("Database Error:", error);
    return NextResponse.json({ status: "❌ FAILED", error: error.message }, { status: 500 });
  }
}