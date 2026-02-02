import {
   Controller,
   Get,
   Put,
   Patch,
   Body,
   Param,
   HttpException,
   HttpStatus,
   Req,
   UploadedFile,
   UseInterceptors,
} from '@nestjs/common';
import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateEmailDto } from './dto/update-email.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import type { Request } from 'express';
import { FileInterceptor, NoFilesInterceptor } from '@nestjs/platform-express';

@Controller('user')
export class UserController {
   constructor(private readonly userService: UserService) {}

   @Put('update')
   @UseInterceptors(NoFilesInterceptor())
   async updateUser(@Body() dto: UpdateUserDto, @Req() request: Request) {
      try {
         const user = await this.userService.updateUser(request.user.id, dto);
         return user;
      } catch (error) {
         throw new HttpException(
            error.message || 'Internal server error',
            error.status || HttpStatus.INTERNAL_SERVER_ERROR,
         );
      }
   }

   @Put('update-email')
   async updateEmail(@Req() request: Request, @Body() dto: UpdateEmailDto) {
      try {
         const user = await this.userService.updateEmail(request.user.id, dto);
         return user;
      } catch (error) {
         throw new HttpException(
            error.message || 'Internal server error',
            error.status || HttpStatus.INTERNAL_SERVER_ERROR,
         );
      }
   }

   @Put('update-password')
   async updatePassword(@Req() request: Request, @Body() dto: UpdatePasswordDto) {
      try {
         const user = await this.userService.updatePassword(request.user.id, dto);
         return user;
      } catch (error) {
         throw new HttpException(
            error.message || 'Internal server error',
            error.status || HttpStatus.INTERNAL_SERVER_ERROR,
         );
      }
   }

   @Patch('status')
   async updateUserStatus(@Req() request: Request, @Body() dto: UpdateUserStatusDto) {
      try {
         const user = await this.userService.updateUserStatus(request.user.id, dto);
         return user;
      } catch (error) {
         throw new HttpException(
            error.message || 'Internal server error',
            error.status || HttpStatus.INTERNAL_SERVER_ERROR,
         );
      }
   }

   @Get('memberships')
   async getUserMemberships(@Req() request: Request) {
      try {
         const memberships = await this.userService.getUserMemberships(request.user.id);
         return memberships;
      } catch (error) {
         throw new HttpException(
            error.message || 'Internal server error',
            error.status || HttpStatus.INTERNAL_SERVER_ERROR,
         );
      }
   }
}
