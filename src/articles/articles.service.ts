import { Injectable, NotFoundException } from '@nestjs/common';
import * as clippingsData from '../data/clippings.json';

const NEWSPAPER_LABELS: Record<string, string> = {
  andhrajyothi: 'Andhrajyothi | ఆంధ్రజ్యోతి',
  eenadu: 'Eenadu | ఈనాడు',
  sakshi: 'Sakshi | సాక్షి',
  andhra_prabha: 'Andhra Prabha | ఆంధ్రప్రభ',
};

const EDITION_LABELS: Record<string, string> = {
  district: 'District Edition | జిల్లా ఎడిషన్',
  main: 'Main Edition | మెయిన్ ఎడిషన్',
};

@Injectable()
export class ArticlesService {
  private clippings = clippingsData.clippings;

  findAll(filters: { newspaper?: string; edition?: string; page?: number }) {
    let result = [...this.clippings];

    if (filters.newspaper) {
      result = result.filter((c) => c.newspaper === filters.newspaper);
    }
    if (filters.edition) {
      result = result.filter((c) => c.edition === filters.edition);
    }
    if (filters.page) {
      result = result.filter((c) => c.page === filters.page);
    }

    return {
      total: result.length,
      date: clippingsData.date,
      district: clippingsData.district,
      location: clippingsData.location,
      clippings: result,
    };
  }

  findOne(id: string) {
    const clipping = this.clippings.find((c) => c.id === id);
    if (!clipping) throw new NotFoundException(`Clipping ${id} not found`);
    return clipping;
  }

  getNewspapers() {
    const unique = [...new Set(this.clippings.map((c) => c.newspaper))];
    return unique.map((np) => ({
      key: np,
      label: NEWSPAPER_LABELS[np] || np,
      count: this.clippings.filter((c) => c.newspaper === np).length,
    }));
  }

  getEditions() {
    const unique = [...new Set(this.clippings.map((c) => c.edition))];
    return unique.map((ed) => ({
      key: ed,
      label: EDITION_LABELS[ed] || ed,
      count: this.clippings.filter((c) => c.edition === ed).length,
    }));
  }

  getSummary() {
    return {
      date: clippingsData.date,
      district: clippingsData.district,
      location: clippingsData.location,
      totalClippings: clippingsData.totalImages,
      newspapers: this.getNewspapers(),
      editions: this.getEditions(),
    };
  }
}
