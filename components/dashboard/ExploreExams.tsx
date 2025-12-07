'use client';

import { useEffect, useState } from 'react';
import ExamCard from './ExamCard';

export default function ExploreExams() {
  const [exams, setExams] = useState<any[]>([]);
  const [enrollments, setEnrollments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [examsRes, enrollmentsRes] = await Promise.all([
          fetch('/api/exams'),
          fetch('/api/enrollments'),
        ]);

        const examsData = await examsRes.json();
        const enrollmentsData = await enrollmentsRes.json();

        setExams(examsData.exams || []);
        setEnrollments(enrollmentsData.enrollments || []);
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

  const enrollmentMap = new Map(
    enrollments.map((e: any) => [e.examType, e.enrollmentType])
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {exams.map((exam) => (
        <ExamCard
          key={exam._id}
          exam={exam}
          enrollmentType={enrollmentMap.get(exam.examType) || null}
        />
      ))}
    </div>
  );
}

