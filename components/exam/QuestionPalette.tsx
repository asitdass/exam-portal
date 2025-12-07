'use client';

import { CheckCircle } from 'lucide-react';

interface QuestionPaletteProps {
  questions: any[];
  answers: any[];
  currentIndex: number;
  onQuestionSelect: (index: number) => void;
}

export default function QuestionPalette({
  questions,
  answers,
  currentIndex,
  onQuestionSelect,
}: QuestionPaletteProps) {
  const getStatusColor = (answer: any) => {
    if (!answer) return 'bg-zinc-200 dark:bg-zinc-800';
    if (answer.status === 'answered' || answer.status === 'answered_marked_for_review') {
      return 'bg-green-500 hover:bg-green-600';
    }
    if (answer.status === 'marked_for_review') {
      return 'bg-yellow-500 hover:bg-yellow-600';
    }
    if (answer.status === 'not_answered') {
      return 'bg-red-500 hover:bg-red-600';
    }
    return 'bg-zinc-200 dark:bg-zinc-800';
  };

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-4">
      <h3 className="font-semibold text-zinc-900 dark:text-zinc-50 mb-4">Question Palette</h3>
      <div className="grid grid-cols-5 gap-2">
        {questions.map((question, index) => {
          const answer = answers.find(
            (a: any) =>
              a.questionId?.toString() === question._id?.toString() ||
              a.questionId?._id?.toString() === question._id?.toString()
          );
          const isCurrent = index === currentIndex;

          return (
            <button
              key={question._id}
              onClick={() => onQuestionSelect(index)}
              className={`w-10 h-10 rounded-lg text-white font-medium transition-colors flex items-center justify-center ${
                isCurrent
                  ? 'ring-2 ring-blue-600 ring-offset-2'
                  : getStatusColor(answer)
              }`}
            >
              {index + 1}
            </button>
          );
        })}
      </div>

      <div className="mt-6 space-y-2 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-500 rounded"></div>
          <span className="text-zinc-700 dark:text-zinc-300">Answered</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-yellow-500 rounded"></div>
          <span className="text-zinc-700 dark:text-zinc-300">Marked for Review</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-red-500 rounded"></div>
          <span className="text-zinc-700 dark:text-zinc-300">Not Answered</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-zinc-200 dark:bg-zinc-800 rounded"></div>
          <span className="text-zinc-700 dark:text-zinc-300">Not Visited</span>
        </div>
      </div>
    </div>
  );
}

