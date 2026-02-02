import bcrypt from 'bcrypt';
import { ENV } from '../config';

export const hash = async (str: string): Promise<string> => {
    return bcrypt.hash(str, ENV.BCRYPT_SALT_ROUNDS);
};

export const verify = async (
    str: string,
    hashStr: string
): Promise<boolean> => {
    return bcrypt.compare(str, hashStr);
};