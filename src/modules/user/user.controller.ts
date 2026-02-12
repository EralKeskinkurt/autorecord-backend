import { Controller, Get, Put, Patch, Body, HttpException, HttpStatus, Req, UseInterceptors } from '@nestjs/common';
import { UserService } from './user.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateEmailDto } from './dto/update-email.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import type { Request } from 'express';

@Controller('user')
export class UserController {
   constructor(private readonly userService: UserService) {}

   @Put('update')
   async updateUser(@Body() dto: UpdateUserDto, @Req() request: Request) {
      const user = await this.userService.updateUser(request.user.id, dto);
      return user;
   }

   @Put('update-email')
   async updateEmail(@Req() request: Request, @Body() dto: UpdateEmailDto) {
      await this.userService.updateEmail(request.user.id, dto);
   }

   @Put('verify-email-change')
   async verifyEmailChange(@Req() request: Request, @Body() body: { code: string }) {
      await this.userService.verifyEmailChange(request.user.id, body.code);
   }

   @Put('update-password')
   async updatePassword(@Req() request: Request, @Body() dto: UpdatePasswordDto) {
      const user = await this.userService.updatePassword(request.user.id, dto);
      return user;
   }

   @Patch('status')
   async updateUserStatus(@Req() request: Request, @Body() dto: UpdateUserStatusDto) {
      const user = await this.userService.updateUserStatus(request.user.id, dto);
      return user;
   }

   @Get('memberships')
   async getUserMemberships(@Req() request: Request) {
      const memberships = await this.userService.getUserMemberships(request.user.id);
      return memberships;
   }
}
