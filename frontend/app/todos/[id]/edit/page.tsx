'use client';

import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useParams, useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { getTodoById } from '@/lib/rest-api';
import { useUpdateTodo } from '@/lib/useUpdateTodo';
import { Todo } from '@/lib/types';

interface EditTodoFormValues {
  title: string;
  description?: string;
  completed: boolean;
}

export default function EditTodoPage() {
  const params = useParams<{ id: string }>();
  const id = params.id;
  const router = useRouter();
  const { status } = useSession();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.push('/login');
    }
  }, [status, router]);

  const {
    data: todo,
    isLoading,
    isError,
    error,
  } = useQuery<Todo, Error>({
    queryKey: ['todo', id],
    queryFn: () => getTodoById(id),
    enabled: Boolean(id) && status === 'authenticated',
    retry: false,
  });

  const updateTodoMutation = useUpdateTodo();

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<EditTodoFormValues>({
    defaultValues: {
      title: '',
      description: '',
      completed: false,
    },
  });

  useEffect(() => {
    if (todo) {
      reset({
        title: todo.title,
        description: todo.description ?? '',
        completed: todo.completed,
      });
    }
  }, [todo, reset]);

  if (status === 'loading' || status === 'unauthenticated') {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-gray-500">
        Checking authentication...
      </div>
    );
  }

  const onSubmit = (formData: EditTodoFormValues) => {
    updateTodoMutation.mutate(
      {
        id,
        data: {
          title: formData.title.trim(),
          description: formData.description?.trim() || '',
          completed: formData.completed,
        },
      },
      {
        onSuccess: () => {
          router.push(`/todos/${id}`);
          router.refresh();
        },
      },
    );
  };

  if (isLoading) {
    return (
      <main className="mx-auto max-w-xl py-4">
        <div className="space-y-4 rounded-3xl border border-gray-200/80 bg-white p-6 shadow-2xs sm:p-8">
          <div className="h-7 w-1/3 animate-pulse rounded bg-gray-200" />
          <div className="h-10 w-full animate-pulse rounded bg-gray-100" />
          <div className="h-24 w-full animate-pulse rounded bg-gray-100" />
          <div className="h-5 w-1/4 animate-pulse rounded bg-gray-100" />
        </div>
      </main>
    );
  }

  if (isError || !todo) {
    return (
      <main className="mx-auto max-w-md py-16 text-center">
        <h2 className="mb-2 text-2xl font-bold text-gray-900">
          Unable to Load Todo
        </h2>
        <p className="mb-6 text-sm text-gray-600">
          {error?.message ||
            'The todo item you are trying to edit does not exist or could not be fetched.'}
        </p>
        <Link
          href="/todos"
          className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#FF6767] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#f25555]"
        >
          Back to All Todos
        </Link>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-xl py-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          Edit Todo
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Update task details
        </p>
      </div>

      {updateTodoMutation.isError && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p className="font-semibold">Failed to update todo</p>
          <p className="mt-0.5">
            {updateTodoMutation.error?.message ||
              'Something went wrong while saving changes.'}
          </p>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-3xl border border-gray-200/80 bg-white p-6 shadow-2xs sm:p-8"
      >
        <div>
          <label
            htmlFor="title"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Title <span className="text-[#FF6767]">*</span>
          </label>
          <input
            id="title"
            type="text"
            {...register('title', {
              required: 'Title is required',
              minLength: {
                value: 3,
                message: 'Title must be at least 3 characters long',
              },
            })}
            className={`w-full rounded-xl border px-3.5 py-2.5 text-sm text-gray-900 focus:outline-none focus:ring-2 ${
              errors.title
                ? 'border-red-500 focus:ring-red-200'
                : 'border-gray-300 focus:border-[#FF6767] focus:ring-[#FF6767]/20'
            }`}
          />
          {errors.title && (
            <p className="mt-1.5 text-xs font-medium text-red-600">
              {errors.title.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="description"
            className="mb-1.5 block text-sm font-medium text-gray-700"
          >
            Description <span className="text-gray-400">(optional)</span>
          </label>
          <textarea
            id="description"
            rows={4}
            {...register('description')}
            className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#FF6767] focus:outline-none focus:ring-2 focus:ring-[#FF6767]/20"
          />
        </div>

        <div className="flex items-center gap-2.5">
          <input
            id="completed"
            type="checkbox"
            {...register('completed')}
            className="h-4 w-4 rounded border-gray-300 accent-[#FF6767] focus:ring-[#FF6767]"
          />
          <label
            htmlFor="completed"
            className="text-sm font-medium text-gray-700"
          >
            Mark as completed
          </label>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-5">
          <Link
            href={`/todos/${id}`}
            className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={updateTodoMutation.isPending}
            className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#FF6767] px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#f25555] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {updateTodoMutation.isPending ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
      </form>
    </main>
  );
}
