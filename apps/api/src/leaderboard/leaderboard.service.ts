import { Injectable } from '@nestjs/common';
import { prisma } from '@metro/database';
import { getRedis } from '../common/redis.provider';

const CACHE_TTL = 60; // seconds

@Injectable()
export class LeaderboardService {
  async getLeaderboard(seasonId: string, offset = 0, limit = 100) {
    const redis = getRedis();
    const cacheKey = `leaderboard:${seasonId}:${offset}:${limit}`;

    // Try cache
    const cached = await redis.get(cacheKey);
    if (cached) {
      return JSON.parse(cached);
    }

    // Query DB
    const entries = await prisma.scoreEntry.findMany({
      where: { seasonId, verified: true },
      orderBy: { score: 'desc' },
      skip: offset,
      take: limit,
      include: { player: { select: { name: true } } },
    });

    const result = {
      entries: entries.map((e, i) => ({
        rank: offset + i + 1,
        playerName: e.player.name,
        score: e.score,
        submittedAt: e.submittedAt.toISOString(),
      })),
    };

    // Cache result
    await redis.set(cacheKey, JSON.stringify(result), 'EX', CACHE_TTL);

    return result;
  }
}
