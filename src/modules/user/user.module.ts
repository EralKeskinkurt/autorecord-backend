import { MiddlewareConsumer, Module, RequestMethod } from '@nestjs/common';
import { UserService } from './user.service';
import { UserController } from './user.controller';
import { AuthenticateMiddleware } from '@/common/middleware/auth.middleware';
import { MailModule } from '../mail/mail.module';

@Module({
   controllers: [UserController],
   providers: [UserService],
   imports: [MailModule],
})
export class UserModule {
   configure(consumer: MiddlewareConsumer) {
      consumer
         .apply(AuthenticateMiddleware)
         .forRoutes(
            { path: 'user/update', method: RequestMethod.PUT },
            { path: 'user/update-email', method: RequestMethod.PUT },
            { path: 'user/verify-email-change', method: RequestMethod.PUT },
            { path: 'user/update-password', method: RequestMethod.PUT },
            { path: 'user/status', method: RequestMethod.PATCH },
            { path: 'user/memberships', method: RequestMethod.GET },
         );
   }
}
