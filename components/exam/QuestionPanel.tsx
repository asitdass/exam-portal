'use client';

import { CheckCircle, XCircle, RotateCcw } from 'lucide-react';
import MathText from '@/components/MathText';

interface QuestionPanelProps {
  question: any;
  answer: any;
  onAnswerChange: (questionId: string, option: string) => void;
  onMarkForReview: (questionId: string) => void;
  onClearResponse: (questionId: string) => void;
}

export default function QuestionPanel({
  question,
  answer,
  onAnswerChange,
  onMarkForReview,
  onClearResponse,
}: QuestionPanelProps) {
  if (!question) return null;

  return (
    <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6">
      <div className="mb-4">
        <span className="px-3 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full text-sm font-medium">
          {question.subject}
        </span>
      </div>

      <div className="mb-6">
        <MathText text={question.text} />
      </div>

      <div className="space-y-3 mb-6">
        {question.options.map((option: any) => {
          const isSelected = answer?.selectedOption === option.id;
          return (
            <button
              key={option.id}
              onClick={() => onAnswerChange(question._id, option.id)}
              className={`w-full text-left p-4 rounded-lg border-2 transition-colors ${
                isSelected
                  ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-zinc-200 dark:border-zinc-800 hover:border-blue-300 dark:hover:border-blue-700'
              }`}
            >
              <div className="flex items-center gap-3">
                <div
                  className={`w-6 h-6 rounded-full border-2 flex items-center justify-center ${
                    isSelected
                      ? 'border-blue-600 bg-blue-600'
                      : 'border-zinc-300 dark:border-zinc-700'
                  }`}
                >
                  {isSelected && <CheckCircle className="w-4 h-4 text-white" />}
                </div>
                <span className="font-medium text-zinc-700 dark:text-zinc-300 mr-2">
                  {option.id}.
                </span>
                <MathText text={option.text} />
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => onMarkForReview(question._id)}
          className="px-4 py-2 bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300 rounded-lg hover:bg-yellow-200 dark:hover:bg-yellow-800 transition-colors"
        >
          Mark for Review
        </button>
        {answer?.selectedOption && (
          <button
            onClick={() => onClearResponse(question._id)}
            className="px-4 py-2 bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 rounded-lg hover:bg-zinc-200 dark:hover:bg-zinc-700 transition-colors flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Clear Response
          </button>
        )}
      </div>
    </div>
  );
}

