import { Controller, Get, Post, Patch, Body, Param } from '@nestjs/common';
import { SeasonsService } from './seasons.service';

@Controller('seasons')
export class SeasonsController {
  constructor(private seasonsService: SeasonsService) {}

  @Post()
  create(@Body('name') name: string) {
    return this.seasonsService.create(name);
  }

  @Get()
  findAll() {
    return this.seasonsService.findAll();
  }

  @Get('active')
  findActive() {
    return this.seasonsService.findActive();
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() data: { isActive?: boolean; endDate?: string }) {
    return this.seasonsService.update(id, {
      isActive: data.isActive,
      endDate: data.endDate ? new Date(data.endDate) : undefined,
    });
  }
}
