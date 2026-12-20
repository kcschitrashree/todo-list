import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route';

interface Todo {
  id: number;
  title: string;
  description?: string | null;
  completed: boolean;
  createdAt: string;
  updatedAt: string;
}

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

async function getTodoById(id: string, token?: string): Promise<Todo | null> {
  const res = await fetch(`${API_BASE_URL}/todos/${id}`, {
    cache: 'no-store',
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });

  if (res.status === 404 || res.status === 400 || res.status === 401) {
    return null;
  }

  if (!res.ok) {
    throw new Error('Failed to fetch todo details');
  }

  return res.json();
}

export default async function ViewTodoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const session = await getServerSession(authOptions);
  if (!session) {
    redirect('/login');
  }

  const accessToken = (session as { accessToken?: string }).accessToken;
  const { id } = await params;
  const todo = await getTodoById(id, accessToken);

  if (!todo) {
    notFound();
  }

  return (
    <main className="mx-auto max-w-2xl py-4">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/todos"
          className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
        >
          ← Back to List
        </Link>

        <Link
          href={`/todos/${todo.id}/edit`}
          className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#FF6767] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#f25555]"
        >
          Edit Todo
        </Link>
      </div>

      <div className="rounded-3xl border border-gray-200/80 bg-white p-6 shadow-2xs sm:p-8">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h1 className="text-2xl font-bold text-gray-900">{todo.title}</h1>
          <span
            className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold ${
              todo.completed
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-[#FF6767]/15 text-[#FF6767]'
            }`}
          >
            {todo.completed ? 'Completed' : 'Pending'}
          </span>
        </div>

        <div className="mb-6">
          <h2 className="mb-1.5 text-xs font-semibold uppercase tracking-wider text-gray-500">
            Description
          </h2>
          <p className="text-sm leading-relaxed text-gray-700">
            {todo.description || 'No description provided.'}
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 border-t border-gray-100 pt-4 text-sm text-gray-500 sm:grid-cols-2">
          <div>
            <span className="font-medium text-gray-700">Created: </span>
            {new Date(todo.createdAt).toLocaleString()}
          </div>
          <div>
            <span className="font-medium text-gray-700">Last Updated: </span>
            {new Date(todo.updatedAt).toLocaleString()}
          </div>
        </div>
      </div>
    </main>
  );
}
