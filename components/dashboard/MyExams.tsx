'use client';

import { useEffect, useState } from 'react';
import ExamCard from './ExamCard';
import { Exam } from '@/lib/models/Exam';

export default function MyExams() {
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [enrollmentsRes, examsRes] = await Promise.all([
          fetch('/api/enrollments'),
          fetch('/api/exams'),
        ]);

        const enrollmentsData = await enrollmentsRes.json();
        const examsData = await examsRes.json();

        setEnrollments(enrollmentsData.enrollments || []);
        setExams(examsData.exams || []);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="text-zinc-600 dark:text-zinc-400">Loading...</div>
      </div>
    );
  }

  const enrolledExams = enrollments.map((enrollment) => {
    const exam = exams.find((e) => e.examType === enrollment.examType);
    return exam ? { ...exam, enrollmentType: enrollment.enrollmentType } : null;
  }).filter(Boolean);

  if (enrolledExams.length === 0) {
    return (
      <div className="text-center py-12">
        <div className="text-zinc-600 dark:text-zinc-400 mb-4">
          You haven't enrolled in any exams yet.
        </div>
        <div className="text-sm text-zinc-500 dark:text-zinc-500">
          Explore exams below to get started!
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {enrolledExams.map((exam: any) => (
        <ExamCard key={exam._id} exam={exam} enrollmentType={exam.enrollmentType} />
      ))}
    </div>
  );
}

