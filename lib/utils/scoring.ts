import { Question } from '../models/Question';
import { Paper } from '../models/Paper';
import { Attempt, IAttempt } from '../models/Attempt';
import dbConnect from '../db';

export interface ScoreResult {
  score: number;
  totalMarks: number;
  subjectWiseScore: {
    Physics?: number;
    Chemistry?: number;
    Maths?: number;
  };
  correctCount: number;
  incorrectCount: number;
  unansweredCount: number;
}

export async function calculateScore(attemptId: string): Promise<ScoreResult> {
  await dbConnect();
  const attempt = await Attempt.findById(attemptId).populate('answers.questionId');
  if (!attempt) {
    throw new Error('Attempt not found');
  }

  const paper = await Paper.findOne({ paperId: attempt.paperId });
  if (!paper) {
    throw new Error('Paper not found');
  }

  const { correct: correctMark, incorrect: incorrectMark, unanswered: unansweredMark } = paper.markingScheme;

  let score = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unansweredCount = 0;
  const subjectWiseScore: { [key: string]: number } = {};

  // Get all questions for this paper
  const questions = await Question.find({ examId: paper.paperId });

  for (const answer of attempt.answers) {
    const question = questions.find(q => q._id.toString() === answer.questionId.toString());
    if (!question) continue;

    const subject = question.subject;
    if (!subjectWiseScore[subject]) {
      subjectWiseScore[subject] = 0;
    }

    if (!answer.selectedOption) {
      unansweredCount++;
      score += unansweredMark;
      subjectWiseScore[subject] += unansweredMark;
    } else if (answer.selectedOption === question.correctOption) {
      correctCount++;
      score += correctMark;
      subjectWiseScore[subject] += correctMark;
    } else {
      incorrectCount++;
      score += incorrectMark;
      subjectWiseScore[subject] += incorrectMark;
    }
  }

  const totalMarks = questions.length * correctMark;

  return {
    score,
    totalMarks,
    subjectWiseScore: {
      Physics: subjectWiseScore['Physics'] || 0,
      Chemistry: subjectWiseScore['Chemistry'] || 0,
      Maths: subjectWiseScore['Maths'] || 0
    },
    correctCount,
    incorrectCount,
    unansweredCount
  };
}

export async function updateAttemptScore(attemptId: string): Promise<void> {
  await dbConnect();
  const scoreResult = await calculateScore(attemptId);
  const attempt = await Attempt.findById(attemptId);
  if (!attempt) return;

  const timeTaken = attempt.submittedAt && attempt.startTime
    ? Math.floor((attempt.submittedAt.getTime() - attempt.startTime.getTime()) / 60000)
    : 0;

  await Attempt.findByIdAndUpdate(attemptId, {
    score: scoreResult.score,
    totalMarks: scoreResult.totalMarks,
    subjectWiseScore: scoreResult.subjectWiseScore,
    timeTaken
  });
}

