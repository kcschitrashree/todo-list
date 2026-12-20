import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getSession } from 'next-auth/react';
import { graphqlClient } from './client';
import { LIST_TODOS, CREATE_TODO } from './operations';
import { Todo } from '../types';

export interface CreateTodoInput {
  title: string;
  description?: string;
}

interface ListTodosResponse {
  listTodos: Todo[];
}

interface CreateTodoResponse {
  createTodo: Todo;
}

async function getAuthHeaders(): Promise<Record<string, string>> {
  const session = await getSession();
  const token = (session as { accessToken?: string } | null)?.accessToken;
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export function useListTodos() {
  return useQuery<Todo[], Error>({
    queryKey: ['todos'],
    queryFn: async () => {
      const headers = await getAuthHeaders();
      const data = await graphqlClient.request<ListTodosResponse>(
        LIST_TODOS,
        {},
        headers,
      );
      return data.listTodos;
    },
  });
}

export function useCreateTodo() {
  const queryClient = useQueryClient();

  return useMutation<Todo, Error, CreateTodoInput>({
    mutationFn: async (input) => {
      const headers = await getAuthHeaders();
      const data = await graphqlClient.request<CreateTodoResponse>(
        CREATE_TODO,
        { input },
        headers,
      );
      return data.createTodo;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['todos'] });
    },
    onError: (error) => {
      console.error('Error creating todo:', error.message);
    },
  });
}
