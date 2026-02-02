import {
   Body,
   Controller,
   Delete,
   Get,
   HttpException,
   HttpStatus,
   Next,
   Post,
   Req,
   Res,
   UnauthorizedException,
} from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import type { Response, Request, NextFunction } from 'express';

@Controller('auth')
export class AuthController {
   constructor(private readonly authService: AuthService) {}

   @Post('register')
   async register(@Res() response: Response, @Body() dto: RegisterDto) {
      try {
         const { accessToken, refreshToken, userId } = await this.authService.register(dto);
         const userData = await this.authService.getAuthByUserId(userId);
         const refreshOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict' as const,
            path: '/',
            maxAge: 7 * 24 * 60 * 60 * 1000,
         };

         const accessOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict' as const,
            path: '/',
            maxAge: 15 * 60 * 1000,
         };

         response
            .cookie('access-token', accessToken, { ...accessOptions })
            .cookie('refresh-token', refreshToken, { ...refreshOptions })
            .status(200)
            .json({ userData });

         return response;
      } catch (error) {
         throw new HttpException(
            error.message || 'Internal server error',
            error.status || HttpStatus.INTERNAL_SERVER_ERROR,
         );
      }
   }

   @Post('login')
   async login(@Res() response: Response, @Body() dto: LoginDto) {
      try {
         const { accessToken, refreshToken, userData } = await this.authService.authenticateUser(dto);

         const refreshOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict' as const,
            path: '/',
            maxAge: 7 * 24 * 60 * 60 * 1000,
         };

         const accessOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict' as const,
            path: '/',
            maxAge: 15 * 60 * 1000,
         };

         response
            .cookie('access-token', accessToken, { ...accessOptions })
            .cookie('refresh-token', refreshToken, { ...refreshOptions })
            .status(200)
            .json({ userData });

         return response;
      } catch (error) {
         throw new HttpException(
            error.message || 'Internal server error',
            error.status || HttpStatus.INTERNAL_SERVER_ERROR,
         );
      }
   }

   @Get('refresh')
   async refresh(@Req() request: Request, @Res() response: Response, @Next() next: NextFunction) {
      try {
         const refreshToken = request.cookies['refresh-token'];

         if (!refreshToken) {
            return next({ status: 401, message: 'Refresh token required' });
         }

         const {
            refreshToken: newRefreshToken,
            accessToken,
            user,
         } = await this.authService.refreshTokens(refreshToken);

         const refreshOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict' as const,
            path: '/',
            maxAge: 7 * 24 * 60 * 60 * 1000,
         };

         const accessOptions = {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict' as const,
            path: '/',
            maxAge: 15 * 60 * 1000,
         };

         response.cookie('access-token', accessToken, { ...accessOptions });
         response.cookie('refresh-token', newRefreshToken, { ...refreshOptions });

         return response.status(200).json({ user });
      } catch (error) {
         response.clearCookie('access-token', { path: '/' });
         response.clearCookie('refresh-token', { path: '/' });
         if (error instanceof HttpException) {
            throw error;
         }
         throw new UnauthorizedException(error.message || 'Token refresh failed');
      }
   }

   @Get('me')
   async me(@Req() request: Request) {
      return this.authService.getAuthByUserId(request.user.id);
   }

   @Delete('logout')
   async logout(@Req() request: Request, @Res() response: Response) {
      try {
         const { refreshToken } = request.cookies;
         if (refreshToken) {
            await this.authService.logout(refreshToken);
         }
         response.clearCookie('Authenticate', { path: '/' });
         response.status(200).json({ message: 'Logout succesfully' });
         return;
      } catch (error) {
         throw new HttpException(
            error.message || 'Internal server error',
            error.status || HttpStatus.INTERNAL_SERVER_ERROR,
         );
      }
   }
}
