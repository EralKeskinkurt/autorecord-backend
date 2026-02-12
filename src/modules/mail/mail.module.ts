import { Module } from '@nestjs/common';
import { MailerModule } from '@nestjs-modules/mailer';
import { MailService } from './mail.service';
import { ENV } from '@/common/config';

@Module({
   imports: [
      MailerModule.forRoot({
         transport: {
            host: ENV.MAIL_HOST,
            port: ENV.MAIL_PORT,
            secure: ENV.MAIL_PORT === 465,
            auth: {
               user: ENV.MAIL_USER,
               pass: ENV.MAIL_PASS,
            },
         },
         defaults: {
            from: ENV.MAIL_FROM,
         },
      }),
   ],
   providers: [MailService],
   exports: [MailService],
})
export class MailModule {}
