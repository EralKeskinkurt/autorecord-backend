import { Injectable } from '@nestjs/common';
import { PrismaClient } from '../../../prisma/client/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { ENV } from '../config/index';

@Injectable()
export class PrismaService extends PrismaClient {
   constructor() {
      const adapter = new PrismaPg({
         connectionString: ENV.DATABASE_URL,
      });
      super({ adapter });
   }
}
