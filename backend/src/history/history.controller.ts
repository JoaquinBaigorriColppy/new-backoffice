import { Controller, Get, Param, Query, UseGuards, ParseIntPipe } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { HistoryService } from './history.service';

@Controller('history')
@UseGuards(AuthGuard('jwt'))
export class HistoryController {
  constructor(private readonly historyService: HistoryService) {}

  @Get()
  list(
    @Query('search') search = '',
    @Query('page') page = '1',
    @Query('limit') limit = '25',
  ) {
    return this.historyService.list(search, Number(page), Number(limit));
  }

  @Get(':id')
  findById(@Param('id', ParseIntPipe) id: number) {
    return this.historyService.findById(id);
  }
}
