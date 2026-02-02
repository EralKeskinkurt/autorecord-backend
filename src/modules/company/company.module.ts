import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { CompanyService } from './company.service';
import { CompanyController } from './company.controller';
import { AuthenticateMiddleware } from '@/common/middleware/auth.middleware';

@Module({
   controllers: [CompanyController],
   providers: [CompanyService],
})
export class CompanyModule {
   configure(consumer: MiddlewareConsumer) {
      consumer
         .apply(AuthenticateMiddleware)
         .forRoutes(
            { path: 'company/create', method: RequestMethod.POST },
            { path: 'company/:id/update', method: RequestMethod.PATCH },
            { path: 'company/:id/list', method: RequestMethod.GET },
         );
   }
}
