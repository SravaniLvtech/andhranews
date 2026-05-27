import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

export type ClippingDocument = Clipping & Document;

@Schema({ timestamps: true })
export class Clipping {
  @Prop({ required: true, unique: true })
  clipId: string;           // e.g. "eenadu_district_p2_1"

  @Prop({ required: true })
  file: string;

  @Prop({ required: true })
  url: string;

  @Prop({ required: true })
  newspaper: string;        // eenadu, sakshi, andhrajyothi, andhra_prabha

  @Prop({ required: true })
  edition: string;          // district, main

  @Prop({ required: true })
  page: number;

  @Prop({ required: true })
  index: number;

  @Prop({ default: 0 })
  width: number;

  @Prop({ default: 0 })
  height: number;

  @Prop({ default: '2025-10-16' })
  date: string;

  @Prop({ default: 'East Godavari' })
  district: string;

  @Prop({ default: 'Rajamahendravaram' })
  location: string;

  @Prop({ default: '' })
  headline: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Category' }], default: [] })
  categories: Types.ObjectId[];
}

export const ClippingSchema = SchemaFactory.createForClass(Clipping);

// Indexes for fast filtering
ClippingSchema.index({ newspaper: 1 });
ClippingSchema.index({ edition: 1 });
ClippingSchema.index({ categories: 1 });
ClippingSchema.index({ newspaper: 1, edition: 1 });
