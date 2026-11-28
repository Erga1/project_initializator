import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async getProfile(userId: number) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('User not found');
    return { id: user.id, email: user.email, name: user.name, createdAt: user.createdAt };
  }

  async updateProfile(userId: number, input: UpdateProfileDto) {
    await this.getProfile(userId);
    const user = await this.prisma.user.update({ where: { id: userId }, data: input });
    return { id: user.id, email: user.email, name: user.name, updatedAt: user.updatedAt };
  }
}
