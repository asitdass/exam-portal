'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Trophy, CheckCircle, XCircle, Clock, BookOpen } from 'lucide-react';
import MathText from '@/components/MathText';

interface ResultsClientProps {
  results: any;
}

export default function ResultsClient({ results }: ResultsClientProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'overview' | 'detailed' | 'solutions'>('overview');

  const { attempt, paper, questions, bestScore, totalAttempts } = results;

  const correctCount = questions.filter((q: any) => q.isCorrect).length;
  const incorrectCount = questions.filter((q: any) => !q.isCorrect && !q.isUnanswered).length;
  const unansweredCount = questions.filter((q: any) => q.isUnanswered).length;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-6">
          <button
            onClick={() => router.back()}
            className="text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50"
          >
            ← Back
          </button>
        </div>

        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full mb-4">
              <Trophy className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
              Exam Results
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400">{paper.title}</p>
          </div>

          {/* Score Card */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
              <div className="text-sm text-blue-700 dark:text-blue-300 mb-1">Total Score</div>
              <div className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                {attempt.score} / {attempt.totalMarks}
              </div>
            </div>
            <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4">
              <div className="text-sm text-green-700 dark:text-green-300 mb-1">Correct</div>
              <div className="text-2xl font-bold text-green-900 dark:text-green-100">
                {correctCount}
              </div>
            </div>
            <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4">
              <div className="text-sm text-red-700 dark:text-red-300 mb-1">Incorrect</div>
              <div className="text-2xl font-bold text-red-900 dark:text-red-100">
                {incorrectCount}
              </div>
            </div>
            <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4">
              <div className="text-sm text-yellow-700 dark:text-yellow-300 mb-1">Unanswered</div>
              <div className="text-2xl font-bold text-yellow-900 dark:text-yellow-100">
                {unansweredCount}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-zinc-200 dark:border-zinc-800 mb-6">
            <div className="flex gap-4">
              <button
                onClick={() => setActiveTab('overview')}
                className={`pb-3 px-4 font-medium transition-colors ${
                  activeTab === 'overview'
                    ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('detailed')}
                className={`pb-3 px-4 font-medium transition-colors ${
                  activeTab === 'detailed'
                    ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                Detailed Analysis
              </button>
              <button
                onClick={() => setActiveTab('solutions')}
                className={`pb-3 px-4 font-medium transition-colors ${
                  activeTab === 'solutions'
                    ? 'border-b-2 border-blue-600 text-blue-600 dark:text-blue-400'
                    : 'text-zinc-600 dark:text-zinc-400'
                }`}
              >
                Solutions
              </button>
            </div>
          </div>

          {/* Tab Content */}
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
                  Subject-wise Performance
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {Object.entries(attempt.subjectWiseScore || {}).map(([subject, score]: [string, any]) => (
                    <div key={subject} className="bg-zinc-50 dark:bg-zinc-800 rounded-lg p-4">
                      <div className="text-sm text-zinc-600 dark:text-zinc-400 mb-1">{subject}</div>
                      <div className="text-xl font-bold text-zinc-900 dark:text-zinc-50">{score}</div>
                    </div>
                  ))}
                </div>
              </div>
              {bestScore && (
                <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg p-4">
                  <div className="text-sm text-green-700 dark:text-green-300 mb-1">Best Score</div>
                  <div className="text-2xl font-bold text-green-900 dark:text-green-100">
                    {bestScore} / {attempt.totalMarks}
                  </div>
                  <div className="text-sm text-green-600 dark:text-green-400 mt-1">
                    Out of {totalAttempts} attempt{totalAttempts > 1 ? 's' : ''}
                  </div>
                </div>
              )}
            </div>
          )}

          {activeTab === 'detailed' && (
            <div className="space-y-4">
              {questions.map((q: any, index: number) => (
                <div
                  key={q.questionId}
                  className={`border rounded-lg p-4 ${
                    q.isCorrect
                      ? 'border-green-200 dark:border-green-800 bg-green-50 dark:bg-green-900/20'
                      : q.isUnanswered
                      ? 'border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-900/20'
                      : 'border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20'
                  }`}
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-zinc-900 dark:text-zinc-50">
                        Q{index + 1}
                      </span>
                      {q.isCorrect ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <XCircle className="w-5 h-5 text-red-600" />
                      )}
                    </div>
                    <div className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                      {q.marksObtained > 0 ? '+' : ''}
                      {q.marksObtained} marks
                    </div>
                  </div>
                  <MathText text={q.question} />
                  <div className="mt-4 space-y-2">
                    <div>
                      <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        Your Answer:{' '}
                      </span>
                      <span
                        className={`font-medium ${
                          q.isCorrect
                            ? 'text-green-700 dark:text-green-300'
                            : 'text-red-700 dark:text-red-300'
                        }`}
                      >
                        {q.selectedOption || 'Not Answered'}
                      </span>
                    </div>
                    <div>
                      <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                        Correct Answer:{' '}
                      </span>
                      <span className="font-medium text-green-700 dark:text-green-300">
                        {q.correctOption}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'solutions' && (
            <div className="space-y-6">
              {questions.map((q: any, index: number) => (
                <div key={q.questionId} className="border border-zinc-200 dark:border-zinc-800 rounded-lg p-6">
                  <div className="mb-4">
                    <span className="font-medium text-zinc-900 dark:text-zinc-50">
                      Question {index + 1}
                    </span>
                  </div>
                  <MathText text={q.question} />
                  {q.solution && (
                    <div className="mt-4">
                      <h4 className="font-semibold text-zinc-900 dark:text-zinc-50 mb-2">
                        Solution:
                      </h4>
                      <MathText text={q.solution} />
                    </div>
                  )}
                  {q.explanation && (
                    <div className="mt-4">
                      <h4 className="font-semibold text-zinc-900 dark:text-zinc-50 mb-2">
                        Explanation:
                      </h4>
                      <MathText text={q.explanation} />
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

