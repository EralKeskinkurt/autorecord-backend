import {
   Injectable,
   ConflictException,
   NotFoundException,
   ForbiddenException,
   BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '@/common/database/prisma.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import { generateSlug } from '@/common/libs/slug';
import { Role } from '../../../prisma/client/enums';
import { userSelectObj } from '@/common/database/db-select/user-select';

@Injectable()
export class CompanyService {
   constructor(private prisma: PrismaService) {}

   async createCompany(userId: string, dto: CreateCompanyDto) {
      const now = new Date();
      const nextMonth = new Date(now);
      nextMonth.setMonth(now.getMonth() + 1);
      const slug = dto.slug || generateSlug(dto.name);

      const existingCompany = await this.prisma.company.findUnique({
         where: { slug },
      });

      if (existingCompany) {
         throw new ConflictException('An company with this slug already exists');
      }

      const user = await this.prisma.user.findUnique({
         where: { id: userId },
      });

      if (!user) {
         throw new NotFoundException('User not found');
      }

      await this.prisma.$transaction(async (tx) => {
         const company = await tx.company.create({
            data: {
               name: dto.name,
               slug,
               isActive: true,
            },
         });

         await tx.membership.create({
            data: {
               userId,
               companyId: company.id,
               role: Role.OWNER,
            },
         });

         const plan = await tx.plan.create({
            data: {
               price: 0,
               name: 'RECORD-LITE',
               interval: 'MONTHLY',
               maxUsers: 1,
            },
         });

         await tx.subscription.create({
            data: {
               currentPeriodEnd: nextMonth,
               status: 'TRIAL',
               planId: plan.id,
               companyId: company.id,
            },
         });
      });

      const updatedUser = this.prisma.user.findUnique({
         where: {
            id: user.id,
         },
         select: userSelectObj,
      });

      return updatedUser;
   }

   async updateCompany(companyId: string, userId: string, dto: UpdateCompanyDto) {
      const company = await this.prisma.company.findUnique({
         where: { id: companyId },
      });

      if (!company) {
         throw new NotFoundException('Company not found');
      }

      const membership = await this.prisma.membership.findUnique({
         where: {
            userId_companyId: {
               userId,
               companyId,
            },
         },
      });

      if (!membership || (membership.role !== Role.OWNER && membership.role !== Role.ADMIN)) {
         throw new ForbiddenException('You do not have permission to update this company');
      }

      const updateData: { name?: string; slug?: string } = {};

      if (dto.name !== undefined) {
         updateData.name = dto.name;
      }

      if (dto.slug !== undefined) {
         if (dto.slug !== company.slug) {
            const existingCompany = await this.prisma.company.findUnique({
               where: { slug: dto.slug },
            });

            if (existingCompany) {
               throw new ConflictException('An company with this slug already exists');
            }

            updateData.slug = dto.slug;
         }
      }

      if (Object.keys(updateData).length === 0) {
         throw new BadRequestException('No fields to update');
      }

      const updatedCompany = await this.prisma.company.update({
         where: { id: companyId },
         data: updateData,
      });

      return updatedCompany;
   }

   async listCompanys(userId: string) {
      const memberships = await this.prisma.membership.findMany({
         where: { userId },
         include: {
            company: {
               select: {
                  id: true,
                  name: true,
                  slug: true,
               },
            },
         },
      });

      return memberships;
   }
}
