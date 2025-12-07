import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../../../../../api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import { Attempt } from '@/lib/models/Attempt';
import { Paper } from '@/lib/models/Paper';
import { Question } from '@/lib/models/Question';
import dbConnect from '@/lib/db';
import ExamInterface from '@/components/exam/ExamInterface';

export default async function ExamAttemptPage({
  params,
}: {
  params: { attemptId: string };
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/login');
  }

  await dbConnect();

  const attempt = await Attempt.findById(params.attemptId);
  if (!attempt) {
    redirect('/dashboard');
  }

  if (attempt.studentId !== session.user.id) {
    redirect('/dashboard');
  }

  if (attempt.isSubmitted) {
    redirect(`/dashboard/results/${params.attemptId}`);
  }

  const paper = await Paper.findOne({ paperId: attempt.paperId });
  if (!paper) {
    redirect('/dashboard');
  }

  // Get questions (without correct answers)
  const questions = await Question.find({ examId: paper.paperId })
    .select('-correctOption')
    .sort({ subject: 1 });

  return (
    <ExamInterface
      attempt={JSON.parse(JSON.stringify(attempt))}
      paper={JSON.parse(JSON.stringify(paper))}
      questions={JSON.parse(JSON.stringify(questions))}
    />
  );
}

