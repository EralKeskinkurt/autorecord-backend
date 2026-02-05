import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { FilesController } from './files.controller';
import { StorageService } from './storage/storage.service';
import { LocalStorageService } from './storage/local.storage';
import { AuthenticateMiddleware } from '@/common/middleware/auth.middleware';

@Module({
   controllers: [FilesController],
   providers: [{ provide: StorageService, useClass: LocalStorageService }],
   exports: [StorageService],
})
export class FilesModule {
   configure(consumer: MiddlewareConsumer) {
      consumer.apply(AuthenticateMiddleware).forRoutes({ path: 'files/avatar', method: RequestMethod.POST });
   }
}
