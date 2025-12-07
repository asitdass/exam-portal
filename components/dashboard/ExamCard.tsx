'use client';

import Link from 'next/link';
import { BookOpen, Users, Clock } from 'lucide-react';

interface ExamCardProps {
  exam: {
    _id: string;
    examType: string;
    name: string;
    description: string;
    price: number;
  };
  enrollmentType?: 'free' | 'full' | null;
}

export default function ExamCard({ exam, enrollmentType }: ExamCardProps) {
  return (
    <Link href={`/dashboard/exams/${exam.examType}`}>
      <div className="bg-white dark:bg-zinc-900 rounded-lg border border-zinc-200 dark:border-zinc-800 p-6 hover:shadow-lg transition-shadow cursor-pointer">
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
              <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
                {exam.name}
              </h3>
              <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                {exam.description}
              </p>
            </div>
          </div>
          {enrollmentType && (
            <span
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                enrollmentType === 'full'
                  ? 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                  : 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
              }`}
            >
              {enrollmentType === 'full' ? 'Full Access' : 'Free'}
            </span>
          )}
        </div>
        <div className="flex items-center justify-between mt-4 pt-4 border-t border-zinc-200 dark:border-zinc-800">
          <div className="flex items-center gap-4 text-sm text-zinc-600 dark:text-zinc-400">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              <span>Timed Exams</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>Leaderboard</span>
            </div>
          </div>
          {!enrollmentType && (
            <div className="text-lg font-semibold text-zinc-900 dark:text-zinc-50">
              ₹{exam.price}
            </div>
          )}
        </div>
      </div>
    </Link>
  );
}

