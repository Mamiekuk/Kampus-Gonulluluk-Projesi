import type { FileCategory } from "@/lib/event-options";

export type StoredFile = {
  originalName: string;
  storedName: string;
  path: string;
  mimeType: string;
  size: number;
  category: FileCategory;
};

export interface StorageService {
  save(file: File, category: FileCategory): Promise<StoredFile>;
}
