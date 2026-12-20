'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';

export default function Navbar() {
  const pathname = usePathname();
  const { data: session, status } = useSession();

  // Hide the entire header on the sign-in page
  if (pathname === '/login' || pathname === '/auth/signin') {
    return null;
  }

  return (
    <header className="sticky top-0 z-10 border-b border-gray-200 bg-white/95 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
        <Link
          href={session ? '/todos' : '/login'}
          className="flex items-center gap-2 text-lg font-bold tracking-tight text-gray-900 transition hover:text-blue-600"
        >
          <span className="inline-block h-2.5 w-2.5 rounded-full bg-blue-600" />
          TaskFlow
        </Link>

        {/* Only show Todo links, user info, and Sign Out when authenticated */}
        {status === 'authenticated' && session ? (
          <div className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/todos"
              className="rounded-lg px-3.5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 hover:text-gray-900"
            >
              All Todos
            </Link>
            <Link
              href="/todos/create"
              className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700"
            >
              + New Todo
            </Link>

            <div className="ml-1 flex items-center gap-3 border-l border-gray-200 pl-3">
              <div className="hidden text-right sm:block">
                {session.user?.name && (
                  <p className="text-xs font-semibold text-gray-900">
                    {session.user.name}
                  </p>
                )}
                {session.user?.email && (
                  <p className="text-xs text-gray-500">{session.user.email}</p>
                )}
              </div>

              <button
                type="button"
                onClick={() => signOut({ callbackUrl: '/login' })}
                className="min-h-[38px] rounded-lg border border-gray-300 bg-white px-3.5 py-1.5 text-sm font-medium text-gray-700 transition hover:bg-gray-100"
              >
                Sign Out
              </button>
            </div>
          </div>
        ) : status === 'unauthenticated' ? (
          <Link
            href="/login"
            className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Sign In
          </Link>
        ) : null}
      </nav>
    </header>
  );
}
