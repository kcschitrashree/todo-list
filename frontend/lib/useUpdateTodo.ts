import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateTodo } from './rest-api';
import { UpdateTodoPayload } from './types';

interface UpdateTodoVariables {
  id: number | string;
  data: UpdateTodoPayload;
}

export function useUpdateTodo() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: UpdateTodoVariables) => updateTodo(id, data),
    onSuccess: (updatedTodo) => {
      // Invalidate both the list of todos and this specific todo in React Query cache
      queryClient.invalidateQueries({ queryKey: ['todos'] });
      queryClient.invalidateQueries({ queryKey: ['todo', String(updatedTodo.id)] });
    },
    onError: (error: Error) => {
      console.error('Error updating todo:', error.message);
    },
  });
}
