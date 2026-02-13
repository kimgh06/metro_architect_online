import { Injectable, NotFoundException } from '@nestjs/common';
import { prisma } from '@metro/database';

@Injectable()
export class SeasonsService {
  async create(name: string) {
    return prisma.season.create({ data: { name } });
  }

  async findAll() {
    return prisma.season.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async findActive() {
    const season = await prisma.season.findFirst({ where: { isActive: true } });
    if (!season) throw new NotFoundException('No active season');
    return season;
  }

  async update(id: string, data: { isActive?: boolean; endDate?: Date }) {
    return prisma.season.update({ where: { id }, data });
  }
}
