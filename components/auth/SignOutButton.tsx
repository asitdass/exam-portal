'use client';

import { signOut } from 'next-auth/react';
import { LogOut } from 'lucide-react';

export default function SignOutButton() {
  return (
    <button
      onClick={() => signOut({ callbackUrl: '/login' })}
      className="flex items-center gap-2 px-4 py-2 text-sm text-zinc-700 dark:text-zinc-300 hover:text-red-600 dark:hover:text-red-400"
    >
      <LogOut className="w-4 h-4" />
      Sign Out
    </button>
  );
}

