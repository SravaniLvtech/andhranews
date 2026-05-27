import { Controller, Get, Param, Query } from '@nestjs/common';
import { ImagesService } from './images.service';

@Controller('images')
export class ImagesController {
  constructor(private readonly imagesService: ImagesService) {}

  // GET /api/images
  @Get()
  findAll() {
    return this.imagesService.findAll();
  }

  // GET /api/images/page/3
  @Get('page/:pageNum')
  findByPage(@Param('pageNum') pageNum: string) {
    return this.imagesService.findByPage(parseInt(pageNum));
  }

  // GET /api/images/newspaper/eenadu
  @Get('newspaper/:newspaper')
  findByNewspaper(@Param('newspaper') newspaper: string) {
    return this.imagesService.findByNewspaper(newspaper);
  }
}
