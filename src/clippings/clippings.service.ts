import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Clipping, ClippingDocument } from '../schemas/clipping.schema';

export interface ClippingFilters {
  newspaper?: string;
  edition?: string;
  category?: string;   // category slug
  page?: number;
}

@Injectable()
export class ClippingsService {
  constructor(
    @InjectModel(Clipping.name) private clippingModel: Model<ClippingDocument>,
  ) {}

  async findAll(filters: ClippingFilters) {
    const query: any = {};

    if (filters.newspaper) query.newspaper = filters.newspaper;
    if (filters.edition) query.edition = filters.edition;
    if (filters.page) query.page = filters.page;

    // Category filter: resolve slug → ObjectId
    if (filters.category) {
      const { Category } = await import('../schemas/category.schema');
      // We need the model — use populate approach instead
      query['_categorySlug'] = filters.category; // handled below
    }

    const pipeline: any[] = [
      {
        $lookup: {
          from: 'categories',
          localField: 'categories',
          foreignField: '_id',
          as: 'categoryDocs',
        },
      },
    ];

    const matchStage: any = {};
    if (filters.newspaper) matchStage.newspaper = filters.newspaper;
    if (filters.edition) matchStage.edition = filters.edition;
    if (filters.page) matchStage.page = filters.page;
    if (filters.category) matchStage['categoryDocs.slug'] = filters.category;

    pipeline.push({ $match: matchStage });
    pipeline.push({ $sort: { newspaper: 1, page: 1, index: 1 } });

    const clippings = await this.clippingModel.aggregate(pipeline);
    return {
      total: clippings.length,
      clippings,
    };
  }

  async findOne(clipId: string) {
    const clipping = await this.clippingModel
      .findOne({ clipId })
      .populate('categories')
      .lean();
    if (!clipping) throw new NotFoundException(`Clipping ${clipId} not found`);
    return clipping;
  }

  async assignCategory(clipId: string, categoryId: string) {
    const clipping = await this.clippingModel.findOne({ clipId });
    if (!clipping) throw new NotFoundException(`Clipping ${clipId} not found`);

    const objId = new Types.ObjectId(categoryId);
    if (!clipping.categories.some((c) => c.equals(objId))) {
      clipping.categories.push(objId);
      await clipping.save();
    }
    return this.clippingModel.findOne({ clipId }).populate('categories').lean();
  }

  async removeCategory(clipId: string, categoryId: string) {
    const objId = new Types.ObjectId(categoryId);
    await this.clippingModel.updateOne(
      { clipId },
      { $pull: { categories: objId } },
    );
    return this.clippingModel.findOne({ clipId }).populate('categories').lean();
  }

  async getSummary() {
    const [total, byNewspaper, byEdition, byCategory] = await Promise.all([
      this.clippingModel.countDocuments(),
      this.clippingModel.aggregate([
        { $group: { _id: '$newspaper', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      this.clippingModel.aggregate([
        { $group: { _id: '$edition', count: { $sum: 1 } } },
      ]),
      this.clippingModel.aggregate([
        { $unwind: { path: '$categories', preserveNullAndEmptyArrays: false } },
        { $lookup: { from: 'categories', localField: 'categories', foreignField: '_id', as: 'cat' } },
        { $unwind: '$cat' },
        { $group: { _id: '$cat.slug', name: { $first: '$cat.name' }, nameInTelugu: { $first: '$cat.nameInTelugu' }, count: { $sum: 1 } } },
        { $sort: { count: -1 } },
      ]),
    ]);

    return { total, byNewspaper, byEdition, byCategory };
  }
}
