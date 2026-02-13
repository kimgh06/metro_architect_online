import { Controller, Post, Body, UseGuards, Request } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/auth.guard';
import { ScoresService } from './scores.service';
import { SubmitScoreDto } from './dto/submit-score.dto';

@Controller('scores')
export class ScoresController {
  constructor(private scoresService: ScoresService) {}

  @UseGuards(JwtAuthGuard)
  @Post('submit')
  submit(
    @Request() req: { user: { id: string } },
    @Body() dto: SubmitScoreDto,
  ) {
    return this.scoresService.submit(req.user.id, dto.seasonId, dto.replay);
  }
}
