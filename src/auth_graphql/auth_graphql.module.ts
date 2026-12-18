import { Module } from '@nestjs/common';
import { AuthGraphqlService } from './auth_graphql.service.js';
import { AuthGraphqlResolver } from './auth_graphql.resolver.js';
import { PassportModule } from '@nestjs/passport';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { JwtStrategy } from './strategies/jwt.strategy.js';

@Module({
  imports: [
    PassportModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.getOrThrow<string>('JWT_SECRET'),
      }),
    }),
  ],
  providers: [AuthGraphqlResolver, AuthGraphqlService, JwtStrategy],
})
export class AuthGraphqlModule {}
