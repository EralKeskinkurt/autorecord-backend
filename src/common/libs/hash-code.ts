import crypto from 'crypto';
import { ENV } from '../config';

export function hashCode(code: string) {
   return crypto.createHmac('sha256', ENV.EMAIL_CODE_SECRET).update(code).digest('hex');
}

export function verifyCode(code: string, hash: string) {
   const hashed = hashCode(code);

   return crypto.timingSafeEqual(Buffer.from(hashed), Buffer.from(hash));
}
