'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, Play, Clock, FileText, AlertCircle } from 'lucide-react';

interface PaperDetailsClientProps {
  paper: any;
  existingAttempts: any[];
  canAttempt: boolean;
  examType: string;
}

export default function PaperDetailsClient({
  paper,
  existingAttempts,
  canAttempt,
  examType,
}: PaperDetailsClientProps) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleStartExam = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/attempts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ paperId: paper.paperId }),
      });

      if (res.ok) {
        const data = await res.json();
        router.push(
          `/dashboard/exams/${examType}/papers/${paper.paperId}/attempt/${data.attempt._id}`
        );
      } else {
        const error = await res.json();
        alert(error.error || 'Failed to start exam');
      }
    } catch (error) {
      console.error('Error starting exam:', error);
      alert('Failed to start exam');
    } finally {
      setLoading(false);
    }
  };

  const bestAttempt = existingAttempts.length > 0
    ? existingAttempts.reduce((best, current) =>
        current.score > best.score ? current : best
      )
    : null;

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href={`/dashboard/exams/${examType}`}
          className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Exam
        </Link>

        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-8">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-4">
            {paper.title}
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="flex items-center gap-2 p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
              <Clock className="w-5 h-5 text-blue-600" />
              <div>
                <div className="text-sm text-zinc-600 dark:text-zinc-400">Duration</div>
                <div className="font-semibold text-zinc-900 dark:text-zinc-50">
                  {paper.duration} minutes
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
              <FileText className="w-5 h-5 text-green-600" />
              <div>
                <div className="text-sm text-zinc-600 dark:text-zinc-400">Questions</div>
                <div className="font-semibold text-zinc-900 dark:text-zinc-50">
                  {paper.totalQuestions}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2 p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
              <Play className="w-5 h-5 text-purple-600" />
              <div>
                <div className="text-sm text-zinc-600 dark:text-zinc-400">Attempts</div>
                <div className="font-semibold text-zinc-900 dark:text-zinc-50">
                  {existingAttempts.length} / {paper.isFree ? '1' : '3'}
                </div>
              </div>
            </div>
          </div>

          {bestAttempt && (
            <div className="mb-6 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <div className="text-sm text-green-700 dark:text-green-300 mb-1">
                Best Score
              </div>
              <div className="text-2xl font-bold text-green-900 dark:text-green-100">
                {bestAttempt.score} / {bestAttempt.totalMarks}
              </div>
            </div>
          )}

          {!canAttempt && (
            <div className="mb-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-yellow-600" />
              <div className="text-yellow-800 dark:text-yellow-200">
                Maximum attempts reached for this paper.
              </div>
            </div>
          )}

          <div className="space-y-4">
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              Instructions
            </h2>
            <ul className="list-disc list-inside space-y-2 text-zinc-700 dark:text-zinc-300">
              <li>Total duration: {paper.duration} minutes</li>
              <li>Total questions: {paper.totalQuestions}</li>
              <li>
                Marking scheme: +{paper.markingScheme.correct} for correct,{' '}
                {paper.markingScheme.incorrect} for incorrect
              </li>
              <li>You can navigate between questions freely</li>
              <li>Use "Mark for Review" to revisit questions later</li>
              <li>Answers are auto-saved periodically</li>
            </ul>
          </div>

          <div className="mt-8">
            {canAttempt ? (
              <button
                onClick={handleStartExam}
                disabled={loading}
                className="w-full px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
              >
                <Play className="w-5 h-5" />
                {loading ? 'Starting...' : 'Start Exam'}
              </button>
            ) : (
              <button
                disabled
                className="w-full px-6 py-3 bg-zinc-400 text-white font-medium rounded-lg cursor-not-allowed"
              >
                Maximum Attempts Reached
              </button>
            )}
          </div>

          {existingAttempts.length > 0 && (
            <div className="mt-8">
              <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50 mb-4">
                Previous Attempts
              </h2>
              <div className="space-y-2">
                {existingAttempts.map((attempt, index) => (
                  <Link
                    key={attempt._id}
                    href={`/dashboard/results/${attempt._id}`}
                    className="block p-4 border border-zinc-200 dark:border-zinc-800 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-medium text-zinc-900 dark:text-zinc-50">
                          Attempt {attempt.attemptNumber}
                        </div>
                        <div className="text-sm text-zinc-600 dark:text-zinc-400">
                          {new Date(attempt.submittedAt).toLocaleString()}
                        </div>
                      </div>
                      <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
                        {attempt.score} / {attempt.totalMarks}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

