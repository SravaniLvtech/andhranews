import { Injectable } from '@nestjs/common';
import * as clippingsData from '../data/clippings.json';

@Injectable()
export class ImagesService {
  private clippings = clippingsData.clippings;

  findAll() {
    return { total: this.clippings.length, images: this.clippings };
  }

  findByPage(page: number) {
    const images = this.clippings.filter((c) => c.page === page);
    return { page, total: images.length, images };
  }

  findByNewspaper(newspaper: string) {
    const images = this.clippings.filter((c) => c.newspaper === newspaper);
    return { newspaper, total: images.length, images };
  }
}
