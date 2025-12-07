import { getServerSession } from 'next-auth';
import { authOptions } from '../../../api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import { Exam } from '@/lib/models/Exam';
import { Paper } from '@/lib/models/Paper';
import { getAvailablePapers } from '@/lib/utils/enrollment';
import dbConnect from '@/lib/db';
import ExamDetailsClient from '@/components/exams/ExamDetailsClient';

export default async function ExamTypePage({
  params,
}: {
  params: { examType: string };
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/login');
  }

  await dbConnect();
  const exam = await Exam.findOne({ examType: params.examType, isActive: true });

  if (!exam) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-zinc-600 dark:text-zinc-400">Exam not found</div>
      </div>
    );
  }

  const papers = await getAvailablePapers(session.user.id, params.examType);

  return <ExamDetailsClient exam={JSON.parse(JSON.stringify(exam))} papers={JSON.parse(JSON.stringify(papers))} />;
}

