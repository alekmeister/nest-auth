import { Resolver } from '@nestjs/graphql';
import { AuthGraphqlService } from './auth_graphql.service.js';

@Resolver()
export class AuthGraphqlResolver {
  constructor(private readonly authGraphqlService: AuthGraphqlService) {}
}
