import { getServerSession } from 'next-auth';
import { authOptions } from '../api/auth/[...nextauth]/route';
import { redirect } from 'next/navigation';
import MyExams from '@/components/dashboard/MyExams';
import ExploreExams from '@/components/dashboard/ExploreExams';
import { BookOpen, Compass } from 'lucide-react';

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect('/login');
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
            Welcome back, {session.user?.name}!
          </h1>
          <p className="text-zinc-600 dark:text-zinc-400">
            Continue your exam preparation journey
          </p>
        </div>

        <div className="space-y-12">
          {/* My Exams Section */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                My Exams
              </h2>
            </div>
            <MyExams />
          </section>

          {/* Explore Exams Section */}
          <section>
            <div className="flex items-center gap-3 mb-6">
              <Compass className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              <h2 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
                Explore Exams
              </h2>
            </div>
            <ExploreExams />
          </section>
        </div>
      </div>
    </div>
  );
}

