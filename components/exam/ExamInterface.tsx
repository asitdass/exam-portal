'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import Timer from './Timer';
import QuestionPanel from './QuestionPanel';
import QuestionPalette from './QuestionPalette';
import SubmitModal from './SubmitModal';

interface ExamInterfaceProps {
  attempt: any;
  paper: any;
  questions: any[];
}

export default function ExamInterface({ attempt, paper, questions }: ExamInterfaceProps) {
  const router = useRouter();
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState(attempt.answers || []);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(
    paper.duration * 60 - Math.floor((Date.now() - new Date(attempt.startTime).getTime()) / 1000)
  );

  // Auto-save every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      saveAnswers();
    }, 30000);

    return () => clearInterval(interval);
  }, [answers]);

  // Auto-submit when time runs out
  useEffect(() => {
    if (timeRemaining <= 0) {
      handleSubmit();
    }
  }, [timeRemaining]);

  const saveAnswers = useCallback(async () => {
    try {
      await fetch(`/api/attempts/${attempt._id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers }),
      });
    } catch (error) {
      console.error('Error saving answers:', error);
    }
  }, [answers, attempt._id]);

  const handleAnswerChange = (questionId: string, selectedOption: string) => {
    setAnswers((prev: any[]) =>
      prev.map((ans) =>
        ans.questionId?.toString() === questionId || ans.questionId?._id?.toString() === questionId
          ? {
              ...ans,
              selectedOption,
              status: ans.status === 'marked_for_review' ? 'answered_marked_for_review' : 'answered',
            }
          : ans
      )
    );
  };

  const handleMarkForReview = (questionId: string) => {
    setAnswers((prev: any[]) =>
      prev.map((ans) =>
        ans.questionId?.toString() === questionId || ans.questionId?._id?.toString() === questionId
          ? {
              ...ans,
              status:
                ans.status === 'answered' || ans.status === 'answered_marked_for_review'
                  ? 'answered_marked_for_review'
                  : 'marked_for_review',
            }
          : ans
      )
    );
  };

  const handleClearResponse = (questionId: string) => {
    setAnswers((prev: any[]) =>
      prev.map((ans) =>
        ans.questionId?.toString() === questionId || ans.questionId?._id?.toString() === questionId
          ? { ...ans, selectedOption: undefined, status: 'not_answered' }
          : ans
      )
    );
  };

  const handleSubmit = async () => {
    try {
      const res = await fetch(`/api/attempts/${attempt._id}/submit`, {
        method: 'POST',
      });

      if (res.ok) {
        router.push(`/dashboard/results/${attempt._id}`);
      }
    } catch (error) {
      console.error('Error submitting exam:', error);
      alert('Failed to submit exam');
    }
  };

  const currentQuestion = questions[currentQuestionIndex];
  const currentAnswer = answers.find(
    (a: any) =>
      a.questionId?.toString() === currentQuestion?._id?.toString() ||
      a.questionId?._id?.toString() === currentQuestion?._id?.toString()
  );

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black">
      <div className="bg-white dark:bg-zinc-900 border-b border-zinc-200 dark:border-zinc-800 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                {paper.title}
              </h1>
              <p className="text-sm text-zinc-600 dark:text-zinc-400">
                Question {currentQuestionIndex + 1} of {questions.length}
              </p>
            </div>
            <Timer
              duration={paper.duration * 60}
              startTime={new Date(attempt.startTime).getTime()}
              onTimeUp={handleSubmit}
            />
            <button
              onClick={() => setShowSubmitModal(true)}
              className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white font-medium rounded-lg transition-colors"
            >
              Submit Exam
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3">
            <QuestionPanel
              question={currentQuestion}
              answer={currentAnswer}
              onAnswerChange={handleAnswerChange}
              onMarkForReview={handleMarkForReview}
              onClearResponse={handleClearResponse}
            />
            <div className="flex items-center justify-between mt-6">
              <button
                onClick={() => setCurrentQuestionIndex(Math.max(0, currentQuestionIndex - 1))}
                disabled={currentQuestionIndex === 0}
                className="px-4 py-2 bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 rounded-lg disabled:opacity-50"
              >
                Previous
              </button>
              <button
                onClick={() =>
                  setCurrentQuestionIndex(Math.min(questions.length - 1, currentQuestionIndex + 1))
                }
                disabled={currentQuestionIndex === questions.length - 1}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
          <div className="lg:col-span-1">
            <QuestionPalette
              questions={questions}
              answers={answers}
              currentIndex={currentQuestionIndex}
              onQuestionSelect={setCurrentQuestionIndex}
            />
          </div>
        </div>
      </div>

      <SubmitModal
        isOpen={showSubmitModal}
        onClose={() => setShowSubmitModal(false)}
        onSubmit={handleSubmit}
        answeredCount={answers.filter((a: any) => a.selectedOption).length}
        totalQuestions={questions.length}
      />
    </div>
  );
}

