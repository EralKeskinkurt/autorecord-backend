import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import { ENV } from './common/config';
import { ValidationPipe } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import bodyParser from 'body-parser';

import { NestExpressApplication } from '@nestjs/platform-express';
import { join } from 'path';

async function bootstrap() {
   const app = await NestFactory.create<NestExpressApplication>(AppModule, { bodyParser: true });

   app.enableCors({
      origin: 'http://localhost:3000',
      credentials: true,
   });

   app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
   app.use(cookieParser());
   app.use(bodyParser.json());

   app.useStaticAssets(join(process.cwd(), 'uploads'), {
      prefix: '/uploads/',
   });

   await app.listen(ENV.HTTP_PORT);
}

bootstrap();
