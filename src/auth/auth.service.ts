import { ConflictException, Injectable } from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterRequest } from './dto/register.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
  ) {}

  async register(dto: RegisterRequest) {
    const { name, email, password } = dto;

    const existUser = await this.prismaService.user.findUnique({
      where: {
        email,
      },
    });

    if (existUser) {
      throw new ConflictException('Пользователь с такой почтой уже существет');
    }

    const user = await this.prismaService.user.create({
      data: {
        email,
        name,
        password: await this.passwordHasher.hash(password),
      },
    });

    return this.tokenService.issue(user.id, { method: 'password' });
  }
}
