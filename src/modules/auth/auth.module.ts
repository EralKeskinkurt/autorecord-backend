import { MiddlewareConsumer, Module, NestModule, RequestMethod } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { AuthenticateMiddleware } from '@/common/middleware/auth.middleware';

@Module({
   imports: [],
   controllers: [AuthController],
   providers: [AuthService],
})
export class AuthModule implements NestModule {
   configure(consumer: MiddlewareConsumer) {
      consumer
         .apply(AuthenticateMiddleware)
         .exclude({ path: 'auth/refresh', method: RequestMethod.GET })
         .forRoutes(
            { path: 'auth/me', method: RequestMethod.GET },
            { path: 'auth/logout', method: RequestMethod.DELETE },
         );
   }
}
