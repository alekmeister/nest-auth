import { Module } from '@nestjs/common';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { getJwtConfig } from './config/jwt.config.js';
import { AuthenticationModule } from '@nestjs/authentication';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver } from '@nestjs/apollo';
import { getGraphQLConfig } from './config/graphql.config.js';
import { AuthGraphqlModule } from './auth_graphql/auth_graphql.module.js';
import { UserModule } from './user/user.module.js';

@Module({
  imports: [
    GraphQLModule.forRootAsync({
      imports: [ConfigModule],
      driver: ApolloDriver,
      useFactory: getGraphQLConfig,
      inject: [ConfigService],
    }),
    // берём отсюда только PasswordHasher; роуты защищает Passport,
    // поэтому глобальный guard выключен, иначе он отвечает 401 раньше Passport
    AuthenticationModule.forRoot({ globalGuard: false }),
    // AuthModule,
    //--------------------------
    JwtModule.registerAsync({
      imports: [ConfigModule],
      useFactory: getJwtConfig,
      inject: [ConfigService],
    }),
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthGraphqlModule,
    UserModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
