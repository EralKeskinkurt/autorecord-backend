import { ENV } from '@/common/config/env.config';
import jwt from 'jsonwebtoken';

export const enum TokenType {
    ACCESS = 'ACCESS',
    REFRESH = 'REFRESH',
}

const ACCESS_TOKEN_EXPIRES_IN = "15m"
const REFRESH_TOKEN_EXPIRES_IN = "7d"

const getJwtSecret = (type: TokenType): string => {
    const secret =
        type === TokenType.ACCESS
            ? ENV.JWT_ACCESS_SECRET_KEY
            : ENV.JWT_REFRESH_SECRET_KEY;

    if (!secret) {
        throw new Error(`${type.toUpperCase()}_TOKEN_SECRET is not defined`);
    }

    return secret;
};

export const createToken = (
    payload: JwtPayload,
    type: TokenType
): string => {
    const expiresIn = type === TokenType.ACCESS ? ACCESS_TOKEN_EXPIRES_IN : REFRESH_TOKEN_EXPIRES_IN;

    return jwt.sign(
        payload,
        getJwtSecret(type),
        { expiresIn }
    );
};

export const verifyToken = <T = JwtPayload>(
    token: string,
    type: TokenType
): T => {
    try {
        return jwt.verify(token, getJwtSecret(type)) as T;
    } catch (error) {
        throw new Error('Invalid or expired token');
    }
};