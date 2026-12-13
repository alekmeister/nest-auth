import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { PasswordHasher, TokenService } from '@nestjs/authentication';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterRequest } from './dto/register.dto.js';
import { LoginRequest } from './dto/login.dto.js';

@Injectable()
export class AuthService {
  constructor(
    private readonly prismaService: PrismaService,
    private readonly passwordHasher: PasswordHasher,
    private readonly tokenService: TokenService,
  ) {}

  async login(dto: LoginRequest) {
    const { password, email } = dto;

    const user = await this.prismaService.user.findUnique({
      where: {
        email,
      },
      select: {
        id: true,
        password: true,
      },
    });

    // сначала проверяем пароль, даже если пользователя нет
    const isValidPassword = await this.passwordHasher.verify(
      password,
      user?.password,
    );

    if (!user || !isValidPassword) {
      throw new UnauthorizedException('Неверная почта или пароль');
    }

    return this.tokenService.issue(user.id, { method: 'password' });
  }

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
