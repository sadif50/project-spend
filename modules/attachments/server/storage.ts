export type StorageProvider = "uploadthing" | "s3";

export type StoredFile = {
  key: string;
  url: string;
  provider: StorageProvider;
  mimeType: string;
  sizeBytes: number;
};

export interface ReceiptStorage {
  upload(file: File): Promise<StoredFile>;
  remove(key: string): Promise<void>;
}

export function getStorageProvider(): StorageProvider {
  if (process.env.UPLOADTHING_TOKEN) {
    return "uploadthing";
  }

  return "s3";
}
