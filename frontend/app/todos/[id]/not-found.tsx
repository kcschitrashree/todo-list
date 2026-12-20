import Link from 'next/link';

export default function TodoNotFound() {
  return (
    <main className="mx-auto max-w-md px-4 py-16 text-center">
      <h2 className="mb-2 text-2xl font-bold text-gray-900">Todo Not Found</h2>
      <p className="mb-6 text-gray-600">
        The todo item you are looking for does not exist or may have been deleted.
      </p>
      <Link
        href="/todos"
        className="inline-block rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
      >
        Back to All Todos
      </Link>
    </main>
  );
}
