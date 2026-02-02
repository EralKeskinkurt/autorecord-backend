interface JwtPayload {
   userId: string;
   role?: string;
   slug?: string;
   iat?: number;
   exp?: number;
}
