import { IsString, IsObject } from 'class-validator';
import type { Replay } from '@metro/sim';

export class SubmitScoreDto {
  @IsString()
  seasonId!: string;

  @IsObject()
  replay!: Replay;
}
