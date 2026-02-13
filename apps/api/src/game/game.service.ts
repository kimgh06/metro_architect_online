import { Injectable } from '@nestjs/common';
import { randomBytes, randomInt } from 'crypto';
import { generateHmac } from '../common/hmac.util';

@Injectable()
export class GameService {
  startGame(playerId: string) {
    const sessionId = randomBytes(16).toString('hex');
    const seed = randomInt(1, 2147483647);
    const hmacToken = generateHmac(`${sessionId}:${playerId}:${seed}`);

    return {
      sessionId,
      seed,
      hmacToken,
      rulesetVersion: '1.0.0',
    };
  }
}
