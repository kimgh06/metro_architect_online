import { Controller, Get, Param, Query } from '@nestjs/common';
import { LeaderboardService } from './leaderboard.service';

@Controller('leaderboard')
export class LeaderboardController {
  constructor(private leaderboardService: LeaderboardService) {}

  @Get(':seasonId')
  getLeaderboard(
    @Param('seasonId') seasonId: string,
    @Query('offset') offset?: string,
    @Query('limit') limit?: string,
  ) {
    return this.leaderboardService.getLeaderboard(
      seasonId,
      offset ? parseInt(offset, 10) : 0,
      limit ? parseInt(limit, 10) : 100,
    );
  }
}
