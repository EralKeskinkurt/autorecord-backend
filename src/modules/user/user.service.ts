import {
   Injectable,
   UnauthorizedException,
   ConflictException,
   BadRequestException,
   NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UpdateEmailDto } from './dto/update-email.dto';
import { UpdatePasswordDto } from './dto/update-password.dto';
import { UpdateUserStatusDto } from './dto/update-user-status.dto';
import { hash, verify } from '@/common/libs/hash';

@Injectable()
export class UserService {
   constructor(private prisma: PrismaService) {}

   async updateUser(userId: string, dto: UpdateUserDto) {
      console.log(dto.name);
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
      const existingUser = await this.prisma.user.findUnique({
         where: { email: dto.email },
      });

      if (existingUser && existingUser.id !== userId) {
         throw new ConflictException('Email already in use');
      }

      const user = await this.prisma.user.findUnique({ where: { id: userId } });
      if (!user) {
         throw new UnauthorizedException('User not found');
      }

      const updatedUser = await this.prisma.user.update({
         where: { id: userId },
         data: { email: dto.email },
      });

      const { passwordHash: _, ...userData } = updatedUser;
      return userData;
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
