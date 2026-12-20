'use client';

import { useEffect } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import { useListTodos } from '@/lib/graphql/hooks';
import { Todo } from '@/lib/types';

export default function ListTodosPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const query = searchParams.get('q')?.toLowerCase() || '';
  const { data: session, status } = useSession();
  const { data: todos, isLoading, isError, error } = useListTodos();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  if (status === 'loading' || status === 'unauthenticated') {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-gray-500">
        Checking authentication...
      </div>
    );
  }

  const filteredTodos =
    todos?.filter(
      (t) =>
        t.title.toLowerCase().includes(query) ||
        (t.description && t.description.toLowerCase().includes(query)),
    ) ?? [];

  const pendingTodos = filteredTodos.filter((todo) => !todo.completed);
  const completedTodos = filteredTodos.filter((todo) => todo.completed);

  const firstName = session?.user?.name?.split(' ')[0] || 'there';

  const renderTaskCard = (todo: Todo) => (
    <div
      key={todo.id}
      className="rounded-2xl border border-gray-200/90 bg-white p-4 shadow-2xs transition hover:border-[#FF6767]/50 hover:shadow-sm"
    >
      <div className="flex items-start gap-3">
        <span
          className={`mt-1 h-3.5 w-3.5 shrink-0 rounded-full border-2 ${
            todo.completed ? 'border-emerald-500' : 'border-[#FF6767]'
          }`}
        />

        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-base font-bold text-gray-900">{todo.title}</h3>
            <div className="flex shrink-0 items-center gap-1.5">
              <Link
                href={`/todos/${todo.id}`}
                className="rounded-lg border border-gray-200 px-2.5 py-1 text-xs font-medium text-gray-600 transition hover:bg-gray-100"
              >
                View
              </Link>
              <Link
                href={`/todos/${todo.id}/edit`}
                className="rounded-lg bg-[#FF6767]/10 px-2.5 py-1 text-xs font-semibold text-[#FF6767] transition hover:bg-[#FF6767] hover:text-white"
              >
                Edit
              </Link>
            </div>
          </div>

          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-gray-500">
            {todo.description || 'No description provided.'}
          </p>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 pt-2.5 text-[11px]">
            <div>
              <span className="text-gray-500">Status: </span>
              <span
                className={`font-semibold ${
                  todo.completed ? 'text-emerald-600' : 'text-[#FF6767]'
                }`}
              >
                {todo.completed ? 'Completed' : 'Pending'}
              </span>
            </div>
            <span className="text-gray-400">
              {new Date(todo.createdAt).toLocaleDateString()}
            </span>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="flex flex-1 flex-col lg:min-h-0">
      {/* Static Welcome Greeting */}
      <div className="mb-5 shrink-0">
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          Welcome back, {firstName} 👋
        </h1>
      </div>

      {/* Error Banner */}
      {isError && (
        <div className="mb-5 shrink-0 rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
          {error?.message || 'Unable to load todos.'}
        </div>
      )}

      {/* Main 2-Column Container (Fills remaining height) */}
      <div className="flex flex-1 flex-col rounded-3xl border border-gray-200/80 bg-[#F8F9FB] p-4 shadow-2xs sm:p-6 lg:min-h-0">
        {isLoading ? (
          <div className="flex items-center gap-2.5 py-12 text-sm font-medium text-gray-500">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#FF6767] border-t-transparent" />
            Loading your tasks...
          </div>
        ) : (
          <div className="grid flex-1 grid-cols-1 gap-6 lg:min-h-0 lg:grid-cols-2">
            {/* Column 1: Pending Tasks (Independent Scroll) */}
            <section className="flex flex-col rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs lg:min-h-0">
              <div className="mb-4 flex shrink-0 items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="text-base text-gray-400">📋</span>
                  <h2 className="text-base font-bold text-[#FF6767]">
                    Pending ({pendingTodos.length})
                  </h2>
                </div>

                <Link
                  href="/todos/create"
                  className="text-xs font-semibold text-gray-500 transition hover:text-[#FF6767]"
                >
                  <span className="mr-1 text-sm font-bold text-[#FF6767]">
                    +
                  </span>
                  Add task
                </Link>
              </div>

              {pendingTodos.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-200 p-8 text-center text-sm text-gray-500">
                  No pending tasks. Click{' '}
                  <Link
                    href="/todos/create"
                    className="font-semibold text-[#FF6767] underline"
                  >
                    + Add task
                  </Link>{' '}
                  to create one!
                </div>
              ) : (
                <div className="flex-1 space-y-3.5 overflow-y-auto pr-1">
                  {pendingTodos.map(renderTaskCard)}
                </div>
              )}
            </section>

            {/* Column 2: Completed Tasks (Independent Scroll) */}
            <section className="flex flex-col rounded-2xl border border-gray-200/70 bg-white p-5 shadow-2xs lg:min-h-0">
              <div className="mb-4 flex shrink-0 items-center gap-2">
                <span className="text-base text-gray-400">☑️</span>
                <h2 className="text-base font-bold text-emerald-600">
                  Completed ({completedTodos.length})
                </h2>
              </div>

              {completedTodos.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-gray-200 p-8 text-center text-sm text-gray-500">
                  No completed tasks yet.
                </div>
              ) : (
                <div className="flex-1 space-y-3.5 overflow-y-auto pr-1">
                  {completedTodos.map(renderTaskCard)}
                </div>
              )}
            </section>
          </div>
        )}
      </div>
    </div>
  );
}
