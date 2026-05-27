import {
  Controller, Post, UploadedFile, UseInterceptors, Body, BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';
import { UploadService } from './upload.service';

@Controller('upload')
export class UploadController {
  constructor(private readonly uploadService: UploadService) {}

  @Post()
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage() }))
  async uploadFile(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: {
      newspaper: string;
      edition: string;
      date: string;
      district: string;
      location: string;
    },
  ) {
    if (!file) throw new BadRequestException('No file uploaded');
    if (!body.newspaper || !body.edition || !body.date) {
      throw new BadRequestException('newspaper, edition, and date are required');
    }
    return this.uploadService.processUpload(file, {
      newspaper: body.newspaper,
      edition: body.edition,
      date: body.date,
      district: body.district || 'East Godavari',
      location: body.location || 'Rajamahendravaram',
    });
  }
}
