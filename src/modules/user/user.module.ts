import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { AuthenticateMiddleware } from '@/common/middleware/auth.middleware';

@Module({
   controllers: [UserController],
   providers: [UserService],
})
export class UserModule {
   configure(consumer: MiddlewareConsumer) {
      consumer
         .apply(AuthenticateMiddleware)
         .forRoutes(
            { path: 'user/update', method: RequestMethod.PUT },
            { path: 'user/update-email', method: RequestMethod.PUT },
            { path: 'user/update-password', method: RequestMethod.PUT },
            { path: 'user/status', method: RequestMethod.PATCH },
            { path: 'user/memberships', method: RequestMethod.GET },
         );
   }
}
