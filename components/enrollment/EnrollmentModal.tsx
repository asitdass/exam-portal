'use client';

import { useState } from 'react';
import { X, Check, Lock } from 'lucide-react';

interface EnrollmentModalProps {
  exam: {
    _id: string;
    examType: string;
    name: string;
    description: string;
    price: number;
  };
  isOpen: boolean;
  onClose: () => void;
  onEnroll: (type: 'free' | 'full') => void;
}

export default function EnrollmentModal({
  exam,
  isOpen,
  onClose,
  onEnroll,
}: EnrollmentModalProps) {
  const [loading, setLoading] = useState(false);

  if (!isOpen) return null;

  const handleEnroll = async (type: 'free' | 'full') => {
    setLoading(true);
    try {
      await onEnroll(type);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white dark:bg-zinc-900 rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-50">
              Enroll in {exam.name}
            </h2>
            <button
              onClick={onClose}
              className="text-zinc-500 hover:text-zinc-700 dark:hover:text-zinc-300"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          <div className="space-y-4">
            {/* Free Enrollment */}
            <div className="border-2 border-blue-200 dark:border-blue-800 rounded-lg p-6 bg-blue-50 dark:bg-blue-900/20">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-2">
                    Free Enrollment
                  </h3>
                  <p className="text-zinc-600 dark:text-zinc-400">
                    Get started with limited access
                  </p>
                </div>
                <span className="px-3 py-1 bg-blue-600 text-white rounded-full text-sm font-medium">
                  FREE
                </span>
              </div>
              <ul className="space-y-2 mb-4">
                <li className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                  <Check className="w-4 h-4 text-blue-600" />
                  1 Previous Year Paper
                </li>
                <li className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                  <Check className="w-4 h-4 text-blue-600" />
                  1 Mock Test
                </li>
                <li className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                  <Check className="w-4 h-4 text-blue-600" />
                  Full Exam Experience
                </li>
              </ul>
              <button
                onClick={() => handleEnroll('free')}
                disabled={loading}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50"
              >
                {loading ? 'Enrolling...' : 'Enroll for Free'}
              </button>
            </div>

            {/* Full Access Enrollment */}
            <div className="border-2 border-green-200 dark:border-green-800 rounded-lg p-6 bg-green-50 dark:bg-green-900/20">
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-2">
                    Full Access
                  </h3>
                  <p className="text-zinc-600 dark:text-zinc-400">
                    Complete access to all papers
                  </p>
                </div>
                <span className="px-3 py-1 bg-green-600 text-white rounded-full text-sm font-medium">
                  ₹{exam.price}
                </span>
              </div>
              <ul className="space-y-2 mb-4">
                <li className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                  <Check className="w-4 h-4 text-green-600" />
                  All Previous Year Papers (Last 15 Years)
                </li>
                <li className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                  <Check className="w-4 h-4 text-green-600" />
                  All Mock Tests
                </li>
                <li className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                  <Check className="w-4 h-4 text-green-600" />
                  Up to 3 Attempts per Paper
                </li>
                <li className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                  <Check className="w-4 h-4 text-green-600" />
                  Leaderboard Access
                </li>
              </ul>
              <button
                onClick={() => handleEnroll('full')}
                disabled={loading}
                className="w-full px-4 py-2 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                {loading ? (
                  'Processing...'
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    Enroll for Full Access - ₹{exam.price}
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

