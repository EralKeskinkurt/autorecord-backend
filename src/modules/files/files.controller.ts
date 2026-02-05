import { BadRequestException, Controller, Post, Req, UploadedFile, UseInterceptors } from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { StorageService } from './storage/storage.service';
import { PrismaService } from '@/common/database/prisma.service';
import type { Request } from 'express';
@Controller('files')
export class FilesController {
   constructor(
      private storage: StorageService,
      private prisma: PrismaService,
   ) {}

   @Post('avatar')
   @UseInterceptors(
      FileInterceptor('file', {
         limits: { fileSize: 3 * 1024 * 1024 },
         fileFilter: (req, file, cb) => {
            const ok = ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype);
            if (!ok) return cb(new BadRequestException('Just jpg/png/webp'), false);
            cb(null, true);
         },
      }),
   )
   async setMyAvatar(@Req() request: Request, @UploadedFile() file: Express.Multer.File) {
      if (!file) throw new BadRequestException('File is required');
      console.log('id: ' + request.user.id);

      const stored = await this.storage.put({
         folder: 'avatars',
         originalName: file.originalname,
         mimeType: file.mimetype,
         buffer: file.buffer,
      });

      const user = await this.prisma.user.findUnique({
         where: { id: request.user.id },
      });

      await this.prisma.user.update({
         where: { id: request.user.id },
         data: { avatarUrl: stored.url, avatarKey: stored.key },
      });

      if (user?.avatarKey) {
         await this.storage.delete(user.avatarKey);
      }

      return;
   }
}
