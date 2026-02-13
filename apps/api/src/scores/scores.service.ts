import { Injectable, BadRequestException } from '@nestjs/common';
import { prisma, Prisma } from '@metro/database';
import { ReplayRunner } from '@metro/sim';
import { verifyHmac } from '../common/hmac.util';
import type { Replay } from '@metro/sim';

@Injectable()
export class ScoresService {
  async submit(playerId: string, seasonId: string, replay: Replay) {
    // Verify HMAC
    const inputsJson = JSON.stringify(replay.inputs);
    if (!verifyHmac(inputsJson, replay.hmac)) {
      throw new BadRequestException('Replay integrity check failed');
    }

    // Re-simulate on server
    const runner = new ReplayRunner();
    const result = runner.run(replay);

    if (!result.valid) {
      throw new BadRequestException('Replay simulation failed');
    }

    // Replay는 JSON-serializable 구조체 → Prisma Json 컬럼에 안전하게 저장
    const replayJson: Prisma.InputJsonValue = JSON.parse(JSON.stringify(replay));

    // Store score
    const entry = await prisma.scoreEntry.create({
      data: {
        playerId,
        seasonId,
        score: result.score,
        replayData: replayJson,
        seed: replay.seed,
        endTick: replay.endTick,
        totalPassengers: result.totalPassengers,
        verified: true,
      },
    });

    // Get rank
    const rank = await prisma.scoreEntry.count({
      where: {
        seasonId,
        score: { gt: result.score },
      },
    });

    return { scoreId: entry.id, score: result.score, rank: rank + 1 };
  }
}
