import { Module } from '@nestjs/common';
import { AuthGraphqlService } from './auth_graphql.service.js';
import { AuthGraphqlResolver } from './auth_graphql.resolver.js';

@Module({
  providers: [AuthGraphqlResolver, AuthGraphqlService],
})
export class AuthGraphqlModule {}
