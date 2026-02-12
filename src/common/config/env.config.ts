import 'dotenv/config';
import { cleanEnv, num, str } from 'envalid';

export const ENV = cleanEnv(process.env, {
   HTTP_PORT: num({ default: 5000 }),
   JWT_ACCESS_SECRET_KEY: str(),
   JWT_REFRESH_SECRET_KEY: str(),
   DATABASE_URL: str(),
   BCRYPT_SALT_ROUNDS: num({ default: 12 }),
   EMAIL_CODE_SECRET: str(),
   MAIL_HOST: str(),
   MAIL_PORT: num({ default: 465 }),
   MAIL_USER: str(),
   MAIL_PASS: str(),
   MAIL_FROM: str(),
});
