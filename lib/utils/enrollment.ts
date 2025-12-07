import { User, IUser } from '../models/User';
import { Paper, IPaper } from '../models/Paper';
import dbConnect from '../db';

export async function checkEnrollment(userId: string, examType: string): Promise<'free' | 'full' | null> {
  await dbConnect();
  const user = await User.findById(userId);
  if (!user) return null;

  const enrollment = user.enrollments.find(e => e.examType === examType);
  if (!enrollment) return null;

  return enrollment.enrollmentType;
}

export async function getFreePapers(examType: string): Promise<IPaper[]> {
  await dbConnect();
  const freePapers = await Paper.find({
    examType,
    isFree: true,
    isActive: true
  }).limit(2);

  return freePapers;
}

export async function getAllPapers(examType: string): Promise<IPaper[]> {
  await dbConnect();
  return await Paper.find({
    examType,
    isActive: true
  }).sort({ year: -1, mockNumber: 1 });
}

export async function getAvailablePapers(userId: string, examType: string): Promise<IPaper[]> {
  await dbConnect();
  const enrollmentType = await checkEnrollment(userId, examType);

  if (!enrollmentType) {
    return [];
  }

  if (enrollmentType === 'free') {
    return await getFreePapers(examType);
  }

  // Full access - return all papers
  return await getAllPapers(examType);
}

export async function canAccessPaper(userId: string, paperId: string): Promise<boolean> {
  await dbConnect();
  const paper = await Paper.findOne({ paperId, isActive: true });
  if (!paper) return false;

  const enrollmentType = await checkEnrollment(userId, paper.examType);
  if (!enrollmentType) return false;

  if (enrollmentType === 'full') return true;

  // For free enrollment, check if paper is in free tier
  if (enrollmentType === 'free' && paper.isFree) return true;

  return false;
}

