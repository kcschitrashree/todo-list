'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';

export default function NavbarAuth() {
  const { data: session, status } = useSession();

  if (status === 'loading') {
    return <span className="text-xs text-gray-400">Loading...</span>;
  }

  if (!session) {
    return (
      <Link
        href="/login"
        className="rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
      >
        Sign In
      </Link>
    );
  }

  return (
    <div className="flex items-center gap-3">
      <span className="hidden text-xs font-medium text-gray-600 sm:inline">
        {session.user?.email}
      </span>
      <button
        type="button"
        onClick={() => signOut({ callbackUrl: '/login' })}
        className="rounded-lg border border-gray-300 bg-white px-3.5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
      >
        Sign Out
      </button>
    </div>
  );
}
