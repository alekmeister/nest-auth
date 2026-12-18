import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { AuthGraphqlService } from './auth_graphql.service.js';
import type { GqlContext } from './interfaces/gql-context.interface.js';
import { AuthModelGql } from './model/AuthModelGql.js';
import { RegisterInput } from './inputs/register.input.js';

@Resolver()
export class AuthGraphqlResolver {
  constructor(private readonly authGraphqlService: AuthGraphqlService) {}

  @Mutation(() => AuthModelGql)
  async register(
    @Context() { res }: GqlContext,
    @Args('data') input: RegisterInput,
  ) {
    return this.authGraphqlService.register(res, input);
  }
}
