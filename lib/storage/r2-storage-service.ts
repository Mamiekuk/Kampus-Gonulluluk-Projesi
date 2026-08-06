import type { FileCategory } from "@/lib/event-options";
import type {
  StorageService,
  StoredFile,
} from "@/lib/storage/storage-service";

function safeExtension(name: string) {
  const match = name.toLowerCase().match(/\.[a-z0-9]{1,8}$/);
  return match?.[0] ?? "";
}

export class R2StorageService implements StorageService {
  async save(file: File, category: FileCategory): Promise<StoredFile> {
    const { env } = await import("cloudflare:workers");
    if (!env.BUCKET) {
      throw new Error("Dosya depolama alanı kullanılamıyor.");
    }
    const storedName = `${crypto.randomUUID()}${safeExtension(file.name)}`;
    const key = `etkinlikler/${category.toLowerCase()}/${storedName}`;
    await env.BUCKET.put(key, await file.arrayBuffer(), {
      httpMetadata: { contentType: file.type },
      customMetadata: {
        originalName: file.name.slice(0, 180),
        category,
      },
    });
    return {
      originalName: file.name.slice(0, 180),
      storedName,
      path: key,
      mimeType: file.type,
      size: file.size,
      category,
    };
  }
}
