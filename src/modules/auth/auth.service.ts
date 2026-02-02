import { Injectable, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import { PrismaService } from '@/common/database/prisma.service';
import { hash, verify } from '@/common/libs/hash';
import { createToken, TokenType, verifyToken } from '@/common/libs/jwt';
import { userSelectObj } from '@/common/database/db-select/user-select';

@Injectable()
export class AuthService {
   constructor(private prisma: PrismaService) {}
   async register(dto: RegisterDto) {
      const existingUser = await this.prisma.user.findUnique({ where: { email: dto.email } });

      if (existingUser) {
         throw new NotFoundException('User with this email already exists');
      }

      const passwordHash = await hash(dto.password);

      const { passwordHash: _, ...newUser } = await this.prisma.user.create({
         data: {
            email: dto.email,
            passwordHash,
            name: dto.name,
            birthdate: dto.birthdate,
            phone: dto.phone,
         },
      });

      if (!newUser) {
         throw new NotFoundException('User could not be created');
      }

      const accessToken = createToken({ userId: newUser.id, slug: '', role: '' }, TokenType.ACCESS);

      const refreshToken = createToken({ userId: newUser.id, slug: '', role: '' }, TokenType.REFRESH);

      await this.prisma.refreshToken.create({
         data: {
            token: refreshToken,
            userId: newUser.id,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
         },
      });

      return { userId: newUser.id, accessToken, refreshToken };
   }

   async authenticateUser(dto: LoginDto) {
      const user = await this.prisma.user.findUnique({
         where: { email: dto.email },
         select: {
            ...userSelectObj,
            passwordHash: true,
         },
      });

      if (!user) {
         throw new NotFoundException('Invalid email or password');
      }

      const isPasswordValid = await verify(dto.password, user.passwordHash);

      if (!isPasswordValid) {
         throw new NotFoundException('Invalid email or password');
      }

      const { passwordHash: _, ...userData } = user;

      const accessToken = createToken({ userId: user.id }, TokenType.ACCESS);

      const refreshToken = createToken({ userId: user.id }, TokenType.REFRESH);

      await this.prisma.refreshToken.create({
         data: {
            token: refreshToken,
            userId: user.id,
            expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
         },
      });

      return { userData, accessToken, refreshToken };
   }

   async refreshTokens(refreshToken: string) {
      const payload = verifyToken(refreshToken, TokenType.REFRESH);

      const storedToken = await this.prisma.refreshToken.findUnique({
         where: { token: refreshToken },
      });

      if (!storedToken || storedToken.expiresAt < new Date()) {
         throw new UnauthorizedException('Invalid refresh token');
      }

      await this.prisma.refreshToken.delete({
         where: { token: refreshToken },
      });

      const user = await this.prisma.user.findUnique({
         where: { id: payload.userId },
         include: { memberships: { include: { company: true } } },
      });

      if (!user) {
         throw new UnauthorizedException('User not found');
      }

      const memberships = await this.prisma.membership.findFirst({
         where: { userId: user.id, role: 'OWNER' },
         include: { company: true },
      });

      if (!memberships) {
         throw new UnauthorizedException('User does not have an owner membership');
      }

      const { passwordHash: _, ...userData } = user;

      const accessToken = createToken({ userId: user?.id }, TokenType.ACCESS);

      const newRefreshToken = createToken({ userId: user?.id }, TokenType.REFRESH);

      await this.prisma.refreshToken.create({
         data: {
            token: newRefreshToken,
            userId: payload.userId,
            expiresAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
         },
      });

      return { accessToken, refreshToken: newRefreshToken, user: userData };
   }

   async getAuthByUserId(userId: string) {
      const user = await this.prisma.user.findUnique({
         where: { id: userId },
         select: userSelectObj,
      });

      if (!user) {
         throw new UnauthorizedException('Kullanıcı bulunamadı');
      }

      return user;
   }

   async logout(refreshToken: string) {
      await this.prisma.refreshToken.deleteMany({
         where: { token: refreshToken },
      });

      return;
   }
}
