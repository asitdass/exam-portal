'use client';

import { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

interface TimerProps {
  duration: number; // in seconds
  startTime: number; // timestamp
  onTimeUp: () => void;
}

export default function Timer({ duration, startTime, onTimeUp }: TimerProps) {
  const [timeRemaining, setTimeRemaining] = useState(
    Math.max(0, duration - Math.floor((Date.now() - startTime) / 1000))
  );

  useEffect(() => {
    if (timeRemaining <= 0) {
      onTimeUp();
      return;
    }

    const interval = setInterval(() => {
      setTimeRemaining((prev) => {
        const newTime = Math.max(0, prev - 1);
        if (newTime === 0) {
          onTimeUp();
        }
        return newTime;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [timeRemaining, onTimeUp]);

  const hours = Math.floor(timeRemaining / 3600);
  const minutes = Math.floor((timeRemaining % 3600) / 60);
  const seconds = timeRemaining % 60;

  const isWarning = timeRemaining <= 300; // 5 minutes
  const isCritical = timeRemaining <= 60; // 1 minute

  return (
    <div
      className={`flex items-center gap-2 px-4 py-2 rounded-lg font-mono ${
        isCritical
          ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
          : isWarning
          ? 'bg-yellow-100 dark:bg-yellow-900 text-yellow-700 dark:text-yellow-300'
          : 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300'
      }`}
    >
      <Clock className="w-5 h-5" />
      <span className="text-lg font-semibold">
        {String(hours).padStart(2, '0')}:{String(minutes).padStart(2, '0')}:
        {String(seconds).padStart(2, '0')}
      </span>
    </div>
  );
}

