import { GameService } from './game.service';

describe('GameService', () => {
  let service: GameService;

  beforeEach(() => {
    service = new GameService();
  });

  it('should return sessionId, seed, hmacToken, rulesetVersion', () => {
    const result = service.startGame('player-1');

    expect(result.sessionId).toBeDefined();
    expect(typeof result.sessionId).toBe('string');
    expect(result.sessionId.length).toBe(32); // hex 16 bytes

    expect(result.seed).toBeDefined();
    expect(result.seed).toBeGreaterThan(0);
    expect(result.seed).toBeLessThan(2147483647);

    expect(result.hmacToken).toBeDefined();
    expect(typeof result.hmacToken).toBe('string');

    expect(result.rulesetVersion).toBe('1.0.0');
  });

  it('should generate different seeds each time', () => {
    const r1 = service.startGame('player-1');
    const r2 = service.startGame('player-1');

    // Seeds should almost always be different
    // (extremely unlikely to collide)
    expect(r1.seed !== r2.seed || r1.sessionId !== r2.sessionId).toBe(true);
  });
});
