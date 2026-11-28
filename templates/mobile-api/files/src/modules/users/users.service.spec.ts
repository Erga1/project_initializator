import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../../prisma/prisma.service';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;
  const prisma = {
    user: { findUnique: jest.fn(), update: jest.fn() },
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const moduleRef: TestingModule = await Test.createTestingModule({
      providers: [UsersService, { provide: PrismaService, useValue: prisma }],
    }).compile();
    service = moduleRef.get(UsersService);
  });

  it('returns a public profile', async () => {
    prisma.user.findUnique.mockResolvedValue({
      id: 1,
      email: 'ada@example.com',
      name: 'Ada',
      createdAt: new Date(),
    });
    const profile = await service.getProfile(1);
    expect(profile.email).toBe('ada@example.com');
  });

  it('throws for unknown profiles', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    await expect(service.getProfile(99)).rejects.toBeInstanceOf(NotFoundException);
  });
});
