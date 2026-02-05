import { Injectable } from '@nestjs/common';
import { StorageService } from './storage.service';
import { PutFileInput, StoredFile } from './types';
import * as fs from 'fs';
import * as path from 'path';
import { randomUUID } from 'crypto';

@Injectable()
export class LocalStorageService extends StorageService {
   private uploadRoot = path.join(process.cwd(), 'uploads');

   async put(input: PutFileInput): Promise<StoredFile> {
      const ext = this.safeExt(input.originalName, input.mimeType);
      const fileName = `${randomUUID()}${ext}`;
      const key = `${input.folder}/${fileName}`;

      const absFolder = path.join(this.uploadRoot, input.folder);
      const absPath = path.join(this.uploadRoot, key);

      if (!fs.existsSync(absFolder)) fs.mkdirSync(absFolder, { recursive: true });
      fs.writeFileSync(absPath, input.buffer);

      const baseUrl = process.env.APP_PUBLIC_URL || 'http://localhost:5000';
      const url = `${baseUrl}/uploads/${key}`;

      return {
         key,
         url,
         mimeType: input.mimeType,
         size: input.buffer.length,
      };
   }

   async delete(key: string): Promise<void> {
      const absPath = path.join(this.uploadRoot, key);
      if (fs.existsSync(absPath)) fs.unlinkSync(absPath);
   }

   private safeExt(originalName: string, mimeType: string) {
      if (mimeType === 'image/jpeg') return '.jpg';
      if (mimeType === 'image/png') return '.png';
      if (mimeType === 'image/webp') return '.webp';

      const ext = path.extname(originalName).toLowerCase();
      if (['.jpg', '.jpeg', '.png', '.webp'].includes(ext)) {
         return ext === '.jpeg' ? '.jpg' : ext;
      }
      return '';
   }
}
