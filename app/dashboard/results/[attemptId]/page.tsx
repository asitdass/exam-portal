import { getServerSession } from 'next-auth';
import { authOptions } from '../../../api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import { Attempt } from '@/lib/models/Attempt';
import { Question } from '@/lib/models/Question';
import { Paper } from '@/lib/models/Paper';
import dbConnect from '@/lib/db';
import ResultsClient from '@/components/results/ResultsClient';

export default async function ResultsPage({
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

  if (!attempt.isSubmitted) {
    redirect(`/dashboard/exams/${attempt.paperId}/attempt/${params.attemptId}`);
  }

  const paper = await Paper.findOne({ paperId: attempt.paperId });
  if (!paper) {
    redirect('/dashboard');
  }

  const questions = await Question.find({ examId: paper.paperId });

  const allAttempts = await Attempt.find({
    studentId: session.user.id,
    paperId: attempt.paperId,
    isSubmitted: true,
  }).sort({ score: -1 });

  const bestAttempt = allAttempts[0];
  const bestScore = bestAttempt?.score || 0;

  const detailedResults = attempt.answers.map((answer: any) => {
    const question = questions.find(
      (q) => q._id.toString() === answer.questionId.toString()
    );
    if (!question) return null;

    const isCorrect = answer.selectedOption === question.correctOption;
    const isUnanswered = !answer.selectedOption;

    let marksObtained = 0;
    if (isCorrect) {
      marksObtained = paper.markingScheme.correct;
    } else if (isUnanswered) {
      marksObtained = paper.markingScheme.unanswered;
    } else {
      marksObtained = paper.markingScheme.incorrect;
    }

    return {
      questionId: question._id,
      question: question.text,
      options: question.options,
      correctOption: question.correctOption,
      selectedOption: answer.selectedOption,
      isCorrect,
      isUnanswered,
      marksObtained,
      timeSpent: answer.timeSpent,
      status: answer.status,
      solution: question.solution,
      explanation: question.explanation,
      concepts: question.concepts,
      subject: question.subject,
    };
  }).filter(Boolean);

  const results = {
    attempt: JSON.parse(JSON.stringify(attempt)),
    paper: JSON.parse(JSON.stringify(paper)),
    questions: detailedResults,
    bestScore,
    totalAttempts: allAttempts.length,
  };

  return <ResultsClient results={results} />;
}

