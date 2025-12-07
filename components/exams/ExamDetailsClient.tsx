'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, BookOpen, Clock, FileText } from 'lucide-react';
import EnrollmentModal from '../enrollment/EnrollmentModal';

interface ExamDetailsClientProps {
  exam: any;
  papers: any[];
}

export default function ExamDetailsClient({ exam, papers }: ExamDetailsClientProps) {
  const router = useRouter();
  const [enrollmentType, setEnrollmentType] = useState<'free' | 'full' | null>(null);
  const [showEnrollmentModal, setShowEnrollmentModal] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function checkUserEnrollment() {
      try {
        const res = await fetch(`/api/enrollments/${exam.examType}`);
        const data = await res.json();
        setEnrollmentType(data.enrollmentType || null);
      } catch (error) {
        console.error('Error checking enrollment:', error);
      } finally {
        setLoading(false);
      }
    }
    checkUserEnrollment();
  }, [exam.examType]);

  const handleEnroll = async (type: 'free' | 'full') => {
    try {
      if (type === 'full') {
        // Redirect to payment
        router.push(`/dashboard/exams/${exam.examType}/payment`);
        return;
      }

      const res = await fetch('/api/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examType: exam.examType, enrollmentType: type }),
      });

      if (res.ok) {
        setEnrollmentType(type);
        setShowEnrollmentModal(false);
        router.refresh();
      }
    } catch (error) {
      console.error('Error enrolling:', error);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-zinc-600 dark:text-zinc-400">Loading...</div>
      </div>
    );
  }

  const previousYearPapers = papers.filter((p) => p.paperType === 'previous_year');
  const mockPapers = papers.filter((p) => p.paperType === 'mock');

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Dashboard
        </Link>

        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-8 mb-8">
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
                {exam.name}
              </h1>
              <p className="text-zinc-600 dark:text-zinc-400">{exam.description}</p>
            </div>
            {!enrollmentType && (
              <button
                onClick={() => setShowEnrollmentModal(true)}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
              >
                Enroll Now
              </button>
            )}
            {enrollmentType === 'free' && (
              <button
                onClick={() => router.push(`/dashboard/exams/${exam.examType}/payment`)}
                className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors"
              >
                Upgrade to Full Access - ₹{exam.price}
              </button>
            )}
          </div>

          {enrollmentType && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-8">
              {/* Previous Year Papers */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                    Previous Year Papers
                  </h2>
                  <span className="text-sm text-zinc-600 dark:text-zinc-400">
                    ({previousYearPapers.length})
                  </span>
                </div>
                <div className="space-y-2">
                  {previousYearPapers.length > 0 ? (
                    previousYearPapers.map((paper) => (
                      <Link
                        key={paper._id}
                        href={`/dashboard/exams/${exam.examType}/papers/${paper.paperId}`}
                        className="block p-4 border border-zinc-200 dark:border-zinc-800 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                      >
                        <div className="font-medium text-zinc-900 dark:text-zinc-50">
                          {paper.title}
                        </div>
                        <div className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                          {paper.year && `Year: ${paper.year}`}
                          {paper.shift && ` • Shift: ${paper.shift}`}
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="text-zinc-600 dark:text-zinc-400">
                      No papers available
                    </div>
                  )}
                </div>
              </div>

              {/* Mock Tests */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <BookOpen className="w-5 h-5 text-green-600" />
                  <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                    Mock Tests
                  </h2>
                  <span className="text-sm text-zinc-600 dark:text-zinc-400">
                    ({mockPapers.length})
                  </span>
                </div>
                <div className="space-y-2">
                  {mockPapers.length > 0 ? (
                    mockPapers.map((paper) => (
                      <Link
                        key={paper._id}
                        href={`/dashboard/exams/${exam.examType}/papers/${paper.paperId}`}
                        className="block p-4 border border-zinc-200 dark:border-zinc-800 rounded-lg hover:bg-zinc-50 dark:hover:bg-zinc-800 transition-colors"
                      >
                        <div className="font-medium text-zinc-900 dark:text-zinc-50">
                          {paper.title}
                        </div>
                        <div className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                          Mock Test {paper.mockNumber}
                        </div>
                      </Link>
                    ))
                  ) : (
                    <div className="text-zinc-600 dark:text-zinc-400">
                      No mock tests available
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {!enrollmentType && (
            <div className="text-center py-12">
              <p className="text-zinc-600 dark:text-zinc-400 mb-4">
                Enroll to access papers and start practicing
              </p>
              <button
                onClick={() => setShowEnrollmentModal(true)}
                className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors"
              >
                Enroll Now
              </button>
            </div>
          )}
        </div>
      </div>

      <EnrollmentModal
        exam={exam}
        isOpen={showEnrollmentModal}
        onClose={() => setShowEnrollmentModal(false)}
        onEnroll={handleEnroll}
      />
    </div>
  );
}

