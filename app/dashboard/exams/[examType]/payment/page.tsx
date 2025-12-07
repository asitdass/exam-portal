'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Lock } from 'lucide-react';
import Link from 'next/link';

export default function PaymentPage({ params }: { params: { examType: string } }) {
  const router = useRouter();
  const [exam, setExam] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    async function fetchExam() {
      try {
        const res = await fetch('/api/exams');
        const data = await res.json();
        const foundExam = data.exams.find((e: any) => e.examType === params.examType);
        setExam(foundExam);
      } catch (error) {
        console.error('Error fetching exam:', error);
      } finally {
        setLoading(false);
      }
    }
    fetchExam();
  }, [params.examType]);

  const handlePayment = async () => {
    setProcessing(true);
    try {
      // Create payment order
      const orderRes = await fetch('/api/payments/create-order', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ examType: params.examType }),
      });

      if (!orderRes.ok) {
        throw new Error('Failed to create payment order');
      }

      const { order } = await orderRes.json();

      // In a real implementation, you would integrate with Razorpay here
      // For now, we'll simulate a successful payment
      const paymentRes = await fetch('/api/payments/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentId: `pay_${Date.now()}`,
          orderId: order.orderId,
          signature: 'mock_signature',
          examType: params.examType,
          amount: exam.price,
        }),
      });

      if (paymentRes.ok) {
        router.push(`/dashboard/exams/${params.examType}`);
      } else {
        throw new Error('Payment verification failed');
      }
    } catch (error) {
      console.error('Payment error:', error);
      alert('Payment failed. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-zinc-600 dark:text-zinc-400">Loading...</div>
      </div>
    );
  }

  if (!exam) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-zinc-600 dark:text-zinc-400">Exam not found</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-black py-8">
      <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link
          href={`/dashboard/exams/${params.examType}`}
          className="inline-flex items-center gap-2 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-50 mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </Link>

        <div className="bg-white dark:bg-zinc-900 rounded-lg shadow-lg p-8">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 dark:bg-green-900 rounded-full mb-4">
              <Lock className="w-8 h-8 text-green-600 dark:text-green-400" />
            </div>
            <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50 mb-2">
              Upgrade to Full Access
            </h1>
            <p className="text-zinc-600 dark:text-zinc-400">{exam.name}</p>
          </div>

          <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-6 mb-6">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-900 dark:text-blue-100 mb-2">
                ₹{exam.price}
              </div>
              <div className="text-sm text-blue-700 dark:text-blue-300">
                One-time payment
              </div>
            </div>
          </div>

          <div className="space-y-4 mb-8">
            <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">
              What's included:
            </h2>
            <ul className="space-y-2">
              <li className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                <span className="text-green-600">✓</span>
                All Previous Year Papers (Last 15 Years)
              </li>
              <li className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                <span className="text-green-600">✓</span>
                All Mock Tests
              </li>
              <li className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                <span className="text-green-600">✓</span>
                Up to 3 Attempts per Paper
              </li>
              <li className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                <span className="text-green-600">✓</span>
                Leaderboard Access
              </li>
              <li className="flex items-center gap-2 text-zinc-700 dark:text-zinc-300">
                <span className="text-green-600">✓</span>
                Detailed Solutions & Explanations
              </li>
            </ul>
          </div>

          <button
            onClick={handlePayment}
            disabled={processing}
            className="w-full px-6 py-3 bg-green-600 hover:bg-green-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
          >
            {processing ? (
              'Processing...'
            ) : (
              <>
                <Lock className="w-5 h-5" />
                Pay ₹{exam.price} and Get Full Access
              </>
            )}
          </button>

          <p className="text-center text-sm text-zinc-600 dark:text-zinc-400 mt-4">
            Secure payment powered by Razorpay
          </p>
        </div>
      </div>
    </div>
  );
}

