import { UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtModule, JwtService } from '@nestjs/jwt';
import { PasswordHasher } from '@nestjs/authentication';
import { Test } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service.js';
import { AuthService } from './auth.service.js';

const config: Record<string, string> = {
  COOKIE_DOMAIN: 'localhost',
  NODE_ENV: 'development',
  JWT_ACCESS_TOKEN_TTL: '2h',
  JWT_REFRESH_TOKEN_TTL: '7d',
};

describe('AuthService.refresh', () => {
  const findUnique = vi.fn();
  const res = { cookie: vi.fn() };
  let service: AuthService;
  let jwt: JwtService;

  const refresh = (refreshToken?: string) =>
    service.refresh({ cookies: { refreshToken } } as any, res as any);

  beforeEach(async () => {
    vi.resetAllMocks();
    findUnique.mockResolvedValue({ id: 'user-1' });

    const module = await Test.createTestingModule({
      imports: [JwtModule.register({ secret: 'test-secret' })],
      providers: [
        AuthService,
        { provide: PrismaService, useValue: { user: { findUnique } } },
        { provide: PasswordHasher, useValue: {} },
        {
          provide: ConfigService,
          useValue: { getOrThrow: (key: string) => config[key] },
        },
      ],
    }).compile();

    service = module.get(AuthService);
    jwt = module.get(JwtService);
  });

  it('выдаёт новые токены и ставит cookie на 7 дней', async () => {
    const result = await refresh(jwt.sign({ sub: 'user-1', type: 'refresh' }));

    expect(jwt.verify(result.accessToken)).toMatchObject({
      sub: 'user-1',
      type: 'access',
    });

    const [name, value, options] = res.cookie.mock.calls[0];
    expect(name).toBe('refreshToken');
    expect(jwt.verify(value)).toMatchObject({ sub: 'user-1', type: 'refresh' });
    const days = (options.expires.getTime() - Date.now()) / 86_400_000;
    expect(days).toBeCloseTo(7, 2);
  });

  it.each([
    ['токена нет', () => undefined],
    ['токен испорчен', () => 'garbage'],
    ['это access-токен', () => jwt.sign({ sub: 'user-1', type: 'access' })],
    [
      'токен истёк',
      () => jwt.sign({ sub: 'user-1', type: 'refresh' }, { expiresIn: -1 }),
    ],
  ])('отвечает 401, если %s', async (_name, token) => {
    await expect(refresh(token())).rejects.toThrow(UnauthorizedException);
    expect(res.cookie).not.toHaveBeenCalled();
  });

  it('отвечает 401, если пользователь удалён', async () => {
    findUnique.mockResolvedValue(null);
    await expect(
      refresh(jwt.sign({ sub: 'user-1', type: 'refresh' })),
    ).rejects.toThrow(UnauthorizedException);
  });
});
