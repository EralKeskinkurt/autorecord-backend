export type StoredFile = {
   key: string;
   url: string;
   mimeType: string;
   size: number;
};

export type PutFileInput = {
   folder: 'avatars' | 'invoices' | 'images';
   originalName: string;
   mimeType: string;
   buffer: Buffer;
};
