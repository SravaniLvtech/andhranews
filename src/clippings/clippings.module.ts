import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ClippingsController } from './clippings.controller';
import { ClippingsService } from './clippings.service';
import { Clipping, ClippingSchema } from '../schemas/clipping.schema';
import { CategoriesModule } from '../categories/categories.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Clipping.name, schema: ClippingSchema }]),
    CategoriesModule,
  ],
  controllers: [ClippingsController],
  providers: [ClippingsService],
  exports: [ClippingsService],
})
export class ClippingsModule {}
