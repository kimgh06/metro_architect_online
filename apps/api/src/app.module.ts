import { Module } from '@nestjs/common';
import { PlayersModule } from './players/players.module';
import { AuthModule } from './auth/auth.module';
import { SeasonsModule } from './seasons/seasons.module';
import { ScoresModule } from './scores/scores.module';
import { LeaderboardModule } from './leaderboard/leaderboard.module';
import { GameModule } from './game/game.module';

@Module({
  imports: [
    AuthModule,
    PlayersModule,
    SeasonsModule,
    ScoresModule,
    LeaderboardModule,
    GameModule,
  ],
})
export class AppModule {}
