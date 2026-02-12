import { Injectable } from '@nestjs/common';
import { MailerService } from '@nestjs-modules/mailer';

@Injectable()
export class MailService {
   constructor(private readonly mailer: MailerService) {}

   async sendEmailChangeCode(to: string, code: string) {
      await this.mailer.sendMail({
         to,
         subject: 'Email değişikliği doğrulama kodu',
         text: `Email değişikliği için kodunuz: ${code}\nKod 10 dakika geçerlidir.`,
      });
   }
}
