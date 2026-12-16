import { Injectable, inject } from '@angular/core';
import { getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { FirebaseService } from './firebase.service';

export interface UploadedFileResult {
  fileName: string;
  fileSizeLabel: string;
  downloadUrl?: string;
  storedInFirebaseStorage: boolean;
}

export function formatFileSize(bytes: number): string {
  const kb = Math.max(1, Math.round(bytes / 1024));
  return kb > 1024 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`;
}

@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly firebase = inject(FirebaseService);

  private compressImageDataUrl(file: File, maxDim = 640): Promise<string | undefined> {
    if (!file.type.startsWith('image/')) return Promise.resolve(undefined);
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => {
        const img = new Image();
        img.onload = () => {
          const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
          const width = Math.max(1, Math.round(img.width * scale));
          const height = Math.max(1, Math.round(img.height * scale));
          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (!ctx) {
            resolve(undefined);
            return;
          }
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.72);
          resolve(dataUrl.length <= 85000 ? dataUrl : undefined);
        };
        img.onerror = () => resolve(undefined);
        img.src = String(reader.result);
      };
      reader.onerror = () => resolve(undefined);
      reader.readAsDataURL(file);
    });
  }

  async uploadFileOrFallback(
    file: File,
    storagePath: string,
    options?: { allowInlineImageFallback?: boolean },
  ): Promise<UploadedFileResult> {
    const baseResult: UploadedFileResult = {
      fileName: file.name,
      fileSizeLabel: formatFileSize(file.size),
      storedInFirebaseStorage: false,
    };

    try {
      const fileRef = ref(this.firebase.storage, storagePath);
      const snapshot = await uploadBytes(fileRef, file, {
        contentType: file.type || 'application/octet-stream',
      });
      const downloadUrl = await getDownloadURL(snapshot.ref);
      return {
        ...baseResult,
        downloadUrl,
        storedInFirebaseStorage: true,
      };
    } catch {
      if (options?.allowInlineImageFallback) {
        const compressed = await this.compressImageDataUrl(file);
        if (compressed) {
          return {
            ...baseResult,
            downloadUrl: compressed,
          };
        }
      }
      return baseResult;
    }
  }
}
