import { PutFileInput, StoredFile } from './types';

export abstract class StorageService {
   abstract put(input: PutFileInput): Promise<StoredFile>;
   abstract delete(key: string): Promise<void>;
}
