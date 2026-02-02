import { Controller, Post, Patch, Body, Param, Req, HttpException, HttpStatus, Get, Res } from '@nestjs/common';
import { CompanyService } from './company.service';
import { CreateCompanyDto } from './dto/create-company.dto';
import { UpdateCompanyDto } from './dto/update-company.dto';
import type { Request } from 'express';

@Controller('company')
export class CompanyController {
   constructor(private readonly companyService: CompanyService) {}

   @Post('create')
   async createCompany(@Req() request: Request, @Body() dto: CreateCompanyDto) {
      try {
         const user = await this.companyService.createCompany(request.user.id, dto);
         return user;
      } catch (error) {
         throw new HttpException(
            error.message || 'Internal server error',
            error.status || HttpStatus.INTERNAL_SERVER_ERROR,
         );
      }
   }

   @Patch(':id/update')
   async updateCompany(@Param('id') id: string, @Req() request: Request, @Body() dto: UpdateCompanyDto) {
      try {
         await this.companyService.updateCompany(id, request.user.id, dto);
         return;
      } catch (error) {
         throw new HttpException(
            error.message || 'Internal server error',
            error.status || HttpStatus.INTERNAL_SERVER_ERROR,
         );
      }
   }

   @Get(':id/list')
   async listCompany(@Req() request: Request) {
      try {
         const company = await this.companyService.listCompanys(request.user.id);
         return company;
      } catch (error) {
         throw new HttpException(
            error.message || 'Internal server error',
            error.status || HttpStatus.INTERNAL_SERVER_ERROR,
         );
      }
   }
}
