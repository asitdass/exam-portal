import { getServerSession } from 'next-auth';
import { authOptions } from '../../../../../../api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import { Paper } from '@/lib/models/Paper';
import { Attempt } from '@/lib/models/Attempt';
import { canAccessPaper } from '@/lib/utils/enrollment';
import dbConnect from '@/lib/db';
import PaperDetailsClient from '@/components/papers/PaperDetailsClient';

export default async function PaperPage({
  params,
}: {
  params: { examType: string; paperId: string };
}) {
  const session = await getServerSession(authOptions);

  if (!session?.user?.id) {
    redirect('/login');
  }

  await dbConnect();

  const hasAccess = await canAccessPaper(session.user.id, params.paperId);
  if (!hasAccess) {
    redirect(`/dashboard/exams/${params.examType}`);
  }

  const paper = await Paper.findOne({ paperId: params.paperId, isActive: true });
  if (!paper) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-zinc-600 dark:text-zinc-400">Paper not found</div>
      </div>
    );
  }

  // Get existing attempts
  const existingAttempts = await Attempt.find({
    studentId: session.user.id,
    paperId: params.paperId,
    isSubmitted: true,
  });

  const canAttempt = existingAttempts.length < 3 || paper.isFree;

  return (
    <PaperDetailsClient
      paper={JSON.parse(JSON.stringify(paper))}
      existingAttempts={JSON.parse(JSON.stringify(existingAttempts))}
      canAttempt={canAttempt}
      examType={params.examType}
    />
  );
}

