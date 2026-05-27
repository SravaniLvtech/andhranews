import { Controller, Get, Param, Query, Patch, Delete, Body } from '@nestjs/common';
import { ClippingsService } from './clippings.service';

@Controller('clippings')
export class ClippingsController {
  constructor(private readonly clippingsService: ClippingsService) {}

  // GET /api/clippings?newspaper=eenadu&edition=district&category=politics&page=2
  @Get()
  findAll(
    @Query('newspaper') newspaper?: string,
    @Query('edition') edition?: string,
    @Query('category') category?: string,
    @Query('page') page?: string,
  ) {
    return this.clippingsService.findAll({
      newspaper,
      edition,
      category,
      page: page ? parseInt(page) : undefined,
    });
  }

  // GET /api/clippings/summary
  @Get('summary')
  getSummary() {
    return this.clippingsService.getSummary();
  }

  // GET /api/clippings/:id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.clippingsService.findOne(id);
  }

  // PATCH /api/clippings/:id/categories  { categoryId: "..." }
  @Patch(':id/categories')
  assignCategory(
    @Param('id') id: string,
    @Body('categoryId') categoryId: string,
  ) {
    return this.clippingsService.assignCategory(id, categoryId);
  }

  // DELETE /api/clippings/:id/categories/:categoryId
  @Delete(':id/categories/:categoryId')
  removeCategory(
    @Param('id') id: string,
    @Param('categoryId') categoryId: string,
  ) {
    return this.clippingsService.removeCategory(id, categoryId);
  }
}
