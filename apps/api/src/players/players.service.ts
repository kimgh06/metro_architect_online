import { Injectable, ConflictException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { prisma } from '@metro/database';

@Injectable()
export class PlayersService {
  constructor(private jwtService: JwtService) {}

  async register(name: string, password: string) {
    const existing = await prisma.player.findUnique({ where: { name } });
    if (existing) {
      throw new ConflictException('Player name already taken');
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const player = await prisma.player.create({
      data: { name, passwordHash },
    });

    const token = this.jwtService.sign({ sub: player.id, name: player.name });
    return { playerId: player.id, token };
  }

  async login(name: string, password: string) {
    const player = await prisma.player.findUnique({ where: { name } });
    if (!player) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const valid = await bcrypt.compare(password, player.passwordHash);
    if (!valid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const token = this.jwtService.sign({ sub: player.id, name: player.name });
    return { playerId: player.id, token };
  }
}
