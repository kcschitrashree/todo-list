'use client';

import { useState, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useRouter } from 'next/navigation';
import { useSession } from 'next-auth/react';
import Link from 'next/link';
import { useCreateTodo } from '@/lib/graphql/hooks';

interface CreateTodoFormValues {
  title: string;
  description?: string;
  completed: boolean;
}

export default function CreateTodoPage() {
  const router = useRouter();
  const { status } = useSession();
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const createTodoMutation = useCreateTodo();

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CreateTodoFormValues>({
    defaultValues: {
      title: '',
      description: '',
      completed: false,
    },
  });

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

  const onSubmit = (formData: CreateTodoFormValues) => {
    setSuccessMessage(null);

    createTodoMutation.mutate(
      {
        title: formData.title.trim(),
        description: formData.description?.trim() || undefined,
      },
      {
        onSuccess: () => {
          setSuccessMessage('Todo created successfully! Redirecting...');
          setTimeout(() => {
            router.push('/todos');
          }, 800);
        },
      },
    );
  };

  return (
    <main className="mx-auto max-w-xl py-4">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900 sm:text-3xl">
          Create New Todo
        </h1>
        <p className="mt-1 text-sm text-gray-500">
          Add a new task to your dashboard
        </p>
      </div>

      {successMessage && (
        <div className="mb-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4 text-sm font-medium text-emerald-800">
          {successMessage}
        </div>
      )}

      {createTodoMutation.isError && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p className="font-semibold">Failed to create todo</p>
          <p className="mt-0.5">
            {createTodoMutation.error?.message ||
              'Something went wrong. Please try again.'}
          </p>
        </div>
      )}

      <form
        onSubmit={handleSubmit(onSubmit)}
        className="space-y-5 rounded-3xl border border-gray-200/80 bg-white p-6 shadow-2xs sm:p-8"
      >
        {/* Title Input */}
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
            placeholder="e.g., Finish Next.js frontend"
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

        {/* Description Textarea */}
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
            placeholder="Add any extra details or notes..."
            {...register('description')}
            className="w-full rounded-xl border border-gray-300 px-3.5 py-2.5 text-sm text-gray-900 focus:border-[#FF6767] focus:outline-none focus:ring-2 focus:ring-[#FF6767]/20"
          />
        </div>

        {/* Completed Checkbox */}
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

        {/* Action Buttons */}
        <div className="flex items-center justify-end gap-3 border-t border-gray-100 pt-5">
          <Link
            href="/todos"
            className="inline-flex min-h-[42px] items-center justify-center rounded-xl border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-50"
          >
            Cancel
          </Link>

          <button
            type="submit"
            disabled={createTodoMutation.isPending}
            className="inline-flex min-h-[42px] items-center justify-center rounded-xl bg-[#FF6767] px-5 py-2 text-sm font-medium text-white shadow-sm transition hover:bg-[#f25555] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {createTodoMutation.isPending ? 'Creating...' : 'Create Todo'}
          </button>
        </div>
      </form>
    </main>
  );
}
