import { UseGuards } from '@nestjs/common';
import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { TodosService } from './todos.service';
import { Todo } from './todo.entity';
import { CreateTodoInput } from './dto/create-todo.input';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { CurrentUser, type AuthUser } from '../auth/current-user.decorator';

@UseGuards(JwtAuthGuard)
@Resolver(() => Todo)
export class TodosResolver {
  constructor(private readonly todosService: TodosService) {}

  @Query(() => [Todo])
  listTodos(@CurrentUser() user: AuthUser): Promise<Todo[]> {
    return this.todosService.findAll(user.userId);
  }

  @Mutation(() => Todo)
  createTodo(
    @Args('input') input: CreateTodoInput,
    @CurrentUser() user: AuthUser,
  ): Promise<Todo> {
    return this.todosService.create(input, user.userId);
  }
}
