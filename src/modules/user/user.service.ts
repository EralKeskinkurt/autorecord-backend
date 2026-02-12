import { Injectable, UnauthorizedException, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateEmailDto } from './dto/update-email.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { hash, verify } from '@/common/libs/hash';
import { hashCode, verifyCode } from '@/common/libs/hash-code';
import { MailService } from '../mail/mail.service';
import { generateCode } from '@/common/libs/generate-code';

@Injectable()
export class UserService {
   constructor(
      private prisma: PrismaService,
      private mailService: MailService,
   ) {}

   async updateUser(userId: string, dto: UpdateUserDto) {
      const user = await this.prisma.user.update({
         where: { id: userId },
         data: {
            name: dto.name,
            birthdate: dto.birthdate,
            phone: dto.phone,
         },
      });
      const { passwordHash: _, ...userData } = user;
      return userData;
   }

   async updateEmail(userId: string, dto: UpdateEmailDto) {
      const user = await this.prisma.user.findUnique({
         where: {
            id: userId,
         },
      });

      if (!user) {
         throw new UnauthorizedException('User not found');
      }

      const isPasswordValid = await verify(dto.password, user.passwordHash);
      if (!isPasswordValid) {
         throw new BadRequestException('Password is incorrect');
      }

      const newEmailIsValid = await this.prisma.user.findUnique({
         where: { email: dto.newEmail },
      });

      if (newEmailIsValid) {
         throw new BadRequestException('This email is already in use');
      }

      const active = await this.prisma.emailChangeRequest.findFirst({
         where: {
            userId,
            status: 'PENDING',
            expiresAt: { gt: new Date() },
         },
         orderBy: { createdAt: 'desc' },
      });

      if (active?.lastSentAt) {
         const diffMs = Date.now() - active.lastSentAt.getTime();
         if (diffMs < 60_000) {
            throw new BadRequestException('Please wait 60 seconds before requesting a new code');
         }
      }

      const code = generateCode();
      const codeHash = hashCode(code);
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

      const req = active
         ? await this.prisma.emailChangeRequest.update({
              where: { id: active.id },
              data: {
                 newEmail: dto.newEmail,
                 oldEmail: user.email,
                 oldCodeHash: codeHash,
                 expiresAt,
                 attempts: 0,
                 lastSentAt: new Date(),
                 status: 'PENDING',
              },
           })
         : await this.prisma.emailChangeRequest.create({
              data: {
                 userId,
                 oldEmail: user.email,
                 newEmail: dto.newEmail,
                 oldCodeHash: codeHash,
                 expiresAt,
                 attempts: 0,
                 lastSentAt: new Date(),
                 status: 'PENDING',
              },
           });

      this.mailService.sendEmailChangeCode(req.oldEmail, code);

      return {
         success: true,
         message: 'Verification code has been sent to your email',
      };
   }

   async verifyEmailChange(userId: string, code: string) {
      const req = await this.prisma.emailChangeRequest.findFirst({
         where: {
            userId,
            status: 'PENDING',
            expiresAt: { gt: new Date() },
         },
         orderBy: { createdAt: 'desc' },
      });

      if (!req) {
         throw new BadRequestException('No pending email change request found');
      }

      if (req.attempts >= 5) {
         await this.prisma.emailChangeRequest.update({
            where: { id: req.id },
            data: { status: 'FAILED' },
         });
         throw new BadRequestException('Too many failed attempts. Please request a new code.');
      }

      const isCodeValid = verifyCode(code, req.oldCodeHash);
      if (!isCodeValid) {
         await this.prisma.emailChangeRequest.update({
            where: { id: req.id },
            data: { attempts: req.attempts + 1 },
         });
         throw new BadRequestException('Invalid verification code');
      }

      await this.prisma.user.update({
         where: { id: userId },
         data: { email: req.newEmail },
      });

      await this.prisma.emailChangeRequest.update({
         where: { id: req.id },
         data: { status: 'COMPLETED' },
      });

      return {
         success: true,
         message: 'Email has been successfully updated',
      };
   }

   async updatePassword(userId: string, dto: UpdatePasswordDto) {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
         throw new UnauthorizedException('User not found');
      }

      const isCurrentPasswordValid = await verify(dto.currentPassword, user.passwordHash);
      if (!isCurrentPasswordValid) {
         throw new BadRequestException('Current password is incorrect');
      }

      const newPasswordHash = await hash(dto.newPassword);

      const updatedUser = await this.prisma.user.update({
         where: { id: userId },
         data: { passwordHash: newPasswordHash },
      });

      const { passwordHash: _, ...userData } = updatedUser;
      return userData;
   }

   async updateUserStatus(userId: string, dto: UpdateUserStatusDto) {
      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
         throw new NotFoundException('User not found');
      }

      const updatedUser = await this.prisma.user.update({
         where: { id: userId },
         data: { isActive: dto.isActive },
      });

      const { passwordHash: _, ...userData } = updatedUser;
      return userData;
   }

   async getUserMemberships(userId: string) {
      const user = await this.prisma.user.findUnique({
         where: { id: userId },
      });

      if (!user) {
         throw new NotFoundException('User not found');
      }

      const memberships = await this.prisma.membership.findMany({
         where: { userId },
         include: {
            company: {
               select: {
                  id: true,
                  name: true,
                  slug: true,
                  isActive: true,
                  createdAt: true,
                  updatedAt: true,
               },
            },
         },
      });

      return memberships;
   }
}
