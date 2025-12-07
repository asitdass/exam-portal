import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../auth/[...nextauth]/route';
import { Attempt } from '@/lib/models/Attempt';
import { Question } from '@/lib/models/Question';
import { Paper } from '@/lib/models/Paper';
import dbConnect from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: { attemptId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user?.id) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    await dbConnect();
    const attempt = await Attempt.findById(params.attemptId).populate('answers.questionId');

    if (!attempt) {
      return NextResponse.json({ error: 'Attempt not found' }, { status: 404 });
    }

    if (attempt.studentId !== session.user.id) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }

    if (!attempt.isSubmitted) {
      return NextResponse.json({ error: 'Attempt not submitted yet' }, { status: 400 });
    }

    // Get paper details
    const paper = await Paper.findOne({ paperId: attempt.paperId });
    if (!paper) {
      return NextResponse.json({ error: 'Paper not found' }, { status: 404 });
    }

    // Get all questions with correct answers
    const questions = await Question.find({ examId: paper.paperId });

    // Get all attempts for this paper by this user
    const allAttempts = await Attempt.find({
      studentId: session.user.id,
      paperId: attempt.paperId,
      isSubmitted: true,
    }).sort({ score: -1 });

    const bestAttempt = allAttempts[0];
    const bestScore = bestAttempt?.score || 0;

    // Prepare detailed results
    const detailedResults = attempt.answers.map((answer) => {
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

    return NextResponse.json({
      attempt,
      paper,
      questions: detailedResults,
      bestScore,
      totalAttempts: allAttempts.length,
    });
  } catch (error) {
    console.error('Error fetching results:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

