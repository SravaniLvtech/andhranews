import { Controller, Get, Param, Query } from '@nestjs/common';
import { ArticlesService } from './articles.service';

@Controller('clippings')
export class ArticlesController {
  constructor(private readonly articlesService: ArticlesService) {}

  // GET /api/clippings?newspaper=eenadu&edition=district&page=2
  @Get()
  findAll(
    @Query('newspaper') newspaper?: string,
    @Query('edition') edition?: string,
    @Query('page') page?: string,
  ) {
    return this.articlesService.findAll({
      newspaper,
      edition,
      page: page ? parseInt(page) : undefined,
    });
  }

  // GET /api/clippings/summary
  @Get('summary')
  getSummary() {
    return this.articlesService.getSummary();
  }

  // GET /api/clippings/newspapers
  @Get('newspapers')
  getNewspapers() {
    return this.articlesService.getNewspapers();
  }

  // GET /api/clippings/editions
  @Get('editions')
  getEditions() {
    return this.articlesService.getEditions();
  }

  // GET /api/clippings/:id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.articlesService.findOne(id);
  }
}
