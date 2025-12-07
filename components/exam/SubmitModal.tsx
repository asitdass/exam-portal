'use client';

import { X, AlertTriangle } from 'lucide-react';

interface SubmitModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: () => void;
  answeredCount: number;
  totalQuestions: number;
}

export default function SubmitModal({
  isOpen,
  onClose,
  onSubmit,
  answeredCount,
  totalQuestions,
}: SubmitModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-lg max-w-md w-full p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-6 h-6 text-yellow-600" />
            <h2 className="text-xl font-bold text-zinc-900 dark:text-zinc-50">
              Confirm Submission
            </h2>
          </div>
          <button
            onClick={onClose}
            className="text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="mb-6">
          <p className="text-zinc-700 dark:text-zinc-300 mb-4">
            Are you sure you want to submit your exam? This action cannot be undone.
          </p>
          <div className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
            <div className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">
              Questions Answered
            </div>
            <div className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              {answeredCount} / {totalQuestions}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-50 rounded-lg hover:bg-zinc-300 dark:hover:bg-zinc-700 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onSubmit}
            className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition-colors"
          >
            Submit Exam
          </button>
        </div>
      </div>
    </div>
  );
}

