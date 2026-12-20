import { getSession } from 'next-auth/react';
import { Todo, UpdateTodoPayload } from './types';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000';

async function resolveAuthHeader(
  explicitToken?: string,
): Promise<Record<string, string>> {
  if (explicitToken) {
    return { Authorization: `Bearer ${explicitToken}` };
  }
  const session = await getSession();
  const token = (session as { accessToken?: string } | null)?.accessToken;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function getTodoById(
  id: number | string,
  explicitToken?: string,
): Promise<Todo> {
  const authHeader = await resolveAuthHeader(explicitToken);

  const res = await fetch(`${API_BASE_URL}/todos/${id}`, {
    cache: 'no-store',
    headers: {
      ...authHeader,
    },
  });

  if (!res.ok) {
    throw new Error(`Failed to fetch todo with ID ${id}`);
  }

  return res.json();
}

export async function updateTodo(
  id: number | string,
  payload: UpdateTodoPayload,
  explicitToken?: string,
): Promise<Todo> {
  const authHeader = await resolveAuthHeader(explicitToken);

  const res = await fetch(`${API_BASE_URL}/todos/${id}`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      ...authHeader,
    },
    body: JSON.stringify(payload),
  });

  if (!res.ok) {
    const errorData = await res.json().catch(() => null);
    throw new Error(errorData?.message || 'Failed to update todo');
  }

  return res.json();
}
