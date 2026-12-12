import { Controller, Get, NotFoundException, Param, ParseIntPipe } from '@nestjs/common';
import { WORKS } from './works.data';

@Controller('works')
export class WorksController {
  @Get()
  list() {
    return WORKS;
  }

  @Get(':id')
  one(@Param('id', ParseIntPipe) id: number) {
    const w = WORKS.find((x) => x.id === id);
    if (!w) throw new NotFoundException('work not found');
    return w;
  }
}
