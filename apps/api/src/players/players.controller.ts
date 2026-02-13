import { Controller, Post, Body } from '@nestjs/common';
import { PlayersService } from './players.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Controller('players')
export class PlayersController {
  constructor(private playersService: PlayersService) {}

  @Post('register')
  register(@Body() dto: RegisterDto) {
    return this.playersService.register(dto.name, dto.password);
  }

  @Post('login')
  login(@Body() dto: LoginDto) {
    return this.playersService.login(dto.name, dto.password);
  }
}
