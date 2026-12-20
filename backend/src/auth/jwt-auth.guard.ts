import { ExecutionContext, Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { GqlExecutionContext } from '@nestjs/graphql';

@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {
  getRequest(context: ExecutionContext) {
    // Handle standard REST HTTP requests
    if (context.getType() === 'http') {
      return context.switchToHttp().getRequest();
    }

    // Handle GraphQL queries and mutations
    const ctx = GqlExecutionContext.create(context);
    return ctx.getContext().req;
  }
}
