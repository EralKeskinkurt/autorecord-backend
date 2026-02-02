import { Injectable, NestMiddleware, HttpException, HttpStatus } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';
import { verifyToken, TokenType } from '@/common/libs/jwt';

@Injectable()
export class AuthenticateMiddleware implements NestMiddleware {
   use(req: Request, res: Response, next: NextFunction) {
      const token = req.cookies['access-token'];

      if (!token) {
         return next(new HttpException('Unauthorized', HttpStatus.UNAUTHORIZED));
      }

      try {
         const payload = verifyToken(token, TokenType.ACCESS);

         req.user = { id: payload.userId };

         return next();
      } catch (err: any) {
         if (err.name === 'TokenExpiredError') {
            return next(new HttpException('Access token expired', HttpStatus.UNAUTHORIZED));
         }

         return next(new HttpException('Invalid access token', HttpStatus.UNAUTHORIZED));
      }
   }
}
