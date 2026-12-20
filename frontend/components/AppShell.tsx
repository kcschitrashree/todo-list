'use client';

import { useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useSession, signOut } from 'next-auth/react';

export default function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchText, setSearchText] = useState(searchParams.get('q') || '');

    if (
    pathname === '/login' ||
    pathname === '/auth/signin' ||
    status !== 'authenticated'
  ) {
    return <>{children}</>;
  }


  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const query = searchText.trim();
    router.push(query ? `/todos?q=${encodeURIComponent(query)}` : '/todos');
  };

  const today = new Date();
  const dayName = today.toLocaleDateString('en-US', { weekday: 'long' });
  const dateStr = today.toLocaleDateString('en-GB');

  const userName = session?.user?.name || 'User';
  const userEmail = session?.user?.email || '';
  const initials = userName.slice(0, 2).toUpperCase();

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F7FB] text-gray-800 lg:h-screen lg:overflow-hidden">
      {/* Top Header Bar (Static) */}
      <header className="shrink-0 border-b border-gray-200/80 bg-[#F8F9FB] px-4 py-3.5 sm:px-8">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="rounded-lg border border-gray-200 bg-white p-2 text-gray-700 lg:hidden"
              aria-label="Toggle Menu"
            >
              ☰
            </button>
            <Link href="/todos" className="text-2xl font-bold tracking-tight">
              <span className="text-[#FF6767]">Dash</span>
              <span className="text-gray-900">board</span>
            </Link>
          </div>

          {/* Search Bar */}
          {status === 'authenticated' && (
            <form
              onSubmit={handleSearch}
              className="hidden max-w-md flex-1 items-center sm:flex"
            >
              <div className="relative flex w-full items-center">
                <input
                  type="text"
                  value={searchText}
                  onChange={(e) => setSearchText(e.target.value)}
                  placeholder="Search your task here..."
                  className="w-full rounded-xl border border-gray-200 bg-white py-2.5 pl-4 pr-11 text-sm text-gray-700 shadow-2xs placeholder:text-gray-400 focus:border-[#FF6767] focus:outline-none"
                />
                <button
                  type="submit"
                  className="absolute right-1.5 flex h-8 w-8 items-center justify-center rounded-lg bg-[#FF6767] text-xs font-bold text-white transition hover:bg-[#f25555]"
                  aria-label="Search"
                >
                  🔍
                </button>
              </div>
            </form>
          )}

          {/* Date Display */}
          <div className="hidden text-right md:block">
            <p className="text-sm font-semibold text-gray-800">{dayName}</p>
            <p className="text-xs font-medium text-[#3ABEFF]">{dateStr}</p>
          </div>
        </div>
      </header>

      {/* Main Container: Static Coral Sidebar + Fixed-Height Content Area */}
      <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 px-4 py-6 sm:px-8 lg:min-h-0 lg:flex-row">
        {status === 'authenticated' && session && (
          <aside
            className={`${
              mobileMenuOpen ? 'flex' : 'hidden'
            } w-full shrink-0 flex-col justify-between rounded-3xl bg-[#FF6767] p-6 text-white shadow-md lg:flex lg:h-full lg:w-64`}
          >
            <div>
              {/* User Profile */}
              <div className="mb-8 flex flex-col items-center text-center">
                <div className="mb-3 flex h-16 w-16 items-center justify-center rounded-full border-2 border-white bg-white/20 text-xl font-bold text-white shadow-sm">
                  {initials}
                </div>
                <p className="text-base font-semibold text-white">{userName}</p>
                <p className="mt-0.5 break-all text-xs text-white/85">
                  {userEmail}
                </p>
              </div>

              {/* Navigation Links */}
              <nav className="space-y-2">
                <Link
                  href="/todos"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    pathname === '/todos'
                      ? 'bg-white text-[#FF6767] shadow-2xs'
                      : 'text-white hover:bg-white/15'
                  }`}
                >
                  <span>⊞</span>
                  <span>Dashboard</span>
                </Link>

                <Link
                  href="/todos/create"
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-semibold transition ${
                    pathname === '/todos/create'
                      ? 'bg-white text-[#FF6767] shadow-2xs'
                      : 'text-white hover:bg-white/15'
                  }`}
                >
                  <span>＋</span>
                  <span>Add New Task</span>
                </Link>
              </nav>
            </div>

            {/* Bottom Logout Button (Always Visible) */}
            <button
              type="button"
              onClick={() => signOut({ callbackUrl: '/login' })}
              className="mt-8 flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-semibold text-white transition hover:bg-white/15"
            >
              <span>↪</span>
              <span>Logout</span>
            </button>
          </aside>
        )}

        {/* Right Main Content */}
        <div className="flex min-w-0 flex-1 flex-col lg:min-h-0">{children}</div>
      </div>
    </div>
  );
}
