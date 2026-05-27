import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Category, CategoryDocument } from '../schemas/category.schema';

@Injectable()
export class CategoriesService {
  constructor(
    @InjectModel(Category.name) private categoryModel: Model<CategoryDocument>,
  ) {}

  findAll() {
    return this.categoryModel.find().sort({ order: 1 }).lean();
  }

  findBySlug(slug: string) {
    return this.categoryModel.findOne({ slug }).lean();
  }

  findByIds(ids: string[]) {
    return this.categoryModel.find({ _id: { $in: ids } }).lean();
  }
}
