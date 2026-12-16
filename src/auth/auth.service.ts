import {
  ConflictException,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { PasswordHasher } from '@nestjs/authentication';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service.js';
import { RegisterRequest } from './dto/register.dto.js';
import { LoginRequest } from './dto/login.dto.js';
import type { Response, Request } from 'express';
import { ConfigService } from '@nestjs/config';
import { isDev } from '../utils/is-dev.util.js';
import type { JwtPayload } from './jwt-payload.interface.js';

@Injectable()
export class AuthService {
  private readonly COOKIE_DOMAIN: string;

  constructor(
    private readonly prismaService: PrismaService,
    private readonly passwordHasher: PasswordHasher,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {
    this.COOKIE_DOMAIN = this.configService.getOrThrow('COOKIE_DOMAIN');
  }

  private async auth(res: Response, id: string) {
    const accessToken = await this.jwtService.signAsync(
      { sub: id, type: 'access' },
      { expiresIn: this.configService.getOrThrow('JWT_ACCESS_TOKEN_TTL') },
    );
    const refreshToken = await this.jwtService.signAsync(
      { sub: id, type: 'refresh' },
      { expiresIn: this.configService.getOrThrow('JWT_REFRESH_TOKEN_TTL') },
    );

    // cookie живёт ровно столько же, сколько сам токен
    const { exp } = this.jwtService.decode<JwtPayload>(refreshToken);
    this.setCookie(res, refreshToken, new Date(exp * 1000));

    return { accessToken };
  }

  async refresh(req: Request, res: Response) {
    const payload = await this.verifyRefreshToken(req.cookies['refreshToken']);

    const user = await this.prismaService.user.findUnique({
      where: { id: payload.sub },
    });

    if (!user) {
      throw new UnauthorizedException('Недействительный refresh-токен');
    }

    return this.auth(res, user.id);
  }

  async login(res: Response, dto: LoginRequest) {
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

    return this.auth(res, user.id);
  }

  async register(res: Response, dto: RegisterRequest) {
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

    return this.auth(res, user.id);
  }

  async logout(res: Response) {
    this.setCookie(res, '', new Date(0));

    return true;
  }

  async validate(id: string) {
    const user = await this.prismaService.user.findUnique({
      where: {
        id,
      },
    });

    if (!user) {
      throw new NotFoundException('Пользователь не найден');
    }

    return user;
  }

  private async verifyRefreshToken(token?: string) {
    let payload: JwtPayload | undefined;

    if (token) {
      // неверная подпись или истёкший срок: verifyAsync бросает ошибку
      payload = await this.jwtService
        .verifyAsync<JwtPayload>(token)
        .catch(() => undefined);
    }

    // access-токен подписан тем же секретом, поэтому проверяем тип
    if (payload?.type !== 'refresh') {
      throw new UnauthorizedException('Недействительный refresh-токен');
    }

    return payload;
  }

  private setCookie(res: Response, value: string, expires: Date) {
    res.cookie('refreshToken', value, {
      httpOnly: true,
      domain: this.COOKIE_DOMAIN,
      expires,
      secure: !isDev(this.configService),
      sameSite: isDev(this.configService) ? 'none' : 'lax',
    });
  }
}
