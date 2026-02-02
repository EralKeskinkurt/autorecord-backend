import 'express';

declare global {
   namespace Express {
      interface Request {
         user: {
            id: string;
            slug?: string;
            role?: string;
         };
      }
   }
}
