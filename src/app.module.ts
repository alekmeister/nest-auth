import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { AuthModule } from './auth/auth.module.js';
import { AuthenticationModule } from '@nestjs/authentication';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    // берём отсюда только PasswordHasher; роуты защищает Passport,
    // поэтому глобальный guard выключен, иначе он отвечает 401 раньше Passport
    AuthenticationModule.forRoot({ globalGuard: false }),
    PrismaModule,
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
