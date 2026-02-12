import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './common/database/prisma.module';
import { HttpExceptionFilter } from './common/filters/http-exeception.filter';
import { AuthModule } from './modules/auth/auth.module';
import { UserModule } from './modules/user/user.module';
import { CompanyModule } from './modules/company/company.module';
import { FilesModule } from './modules/files/files.module';
import { MailModule } from './modules/mail/mail.module';

@Module({
   imports: [
      ConfigModule.forRoot({
         isGlobal: true,
         envFilePath: '.env',
         ignoreEnvFile: true,
      }),
      PrismaModule,
      AuthModule,
      UserModule,
      CompanyModule,
      FilesModule,
      MailModule,
   ],
   providers: [HttpExceptionFilter],
})
export class AppModule {}
