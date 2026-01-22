import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { NgxIndexedDBService } from 'ngx-indexed-db';
import { firstValueFrom, of } from 'rxjs';
import { ESSENTIAL_OFFLINE_IMAGES } from '../../constants/image-assets.constants';

@Injectable({ providedIn: 'root' })
export class OfflineImageService {
  private readonly PLACEHOLDER = 'assets/img/placeholder.png';

  constructor(private http: HttpClient, private dbService: NgxIndexedDBService) {}

  async syncStaticAssets(): Promise<void> {
    if (!navigator.onLine) return;
    await this.preFetchImages(ESSENTIAL_OFFLINE_IMAGES);
  }

  async getImageUrl(url: string): Promise<string> {
    if (!url) return this.PLACEHOLDER;

    try {
      const cachedImage: any = await firstValueFrom(this.dbService.getByKey('imageStore', url));

      if (cachedImage) {
        return cachedImage.base64;
      }
      if (navigator.onLine) {
        return await this.downloadAndCache(url);
      }
      return this.PLACEHOLDER;
    } catch (error) {
      console.error('Error loading offline image', error);
      return this.PLACEHOLDER;
    }
  }

  private async downloadAndCache(url: string): Promise<string> {
    try {
      const blob = await firstValueFrom(this.http.get(url, { responseType: 'blob' }));
      const base64 = await this.blobToBase64(blob);

      this.dbService
        .add('imageStore', {
          url: url,
          base64: base64,
          timestamp: Date.now(),
        })
        .subscribe();

      return base64;
    } catch (e) {
      return this.PLACEHOLDER;
    }
  }

  private blobToBase64(blob: Blob): Promise<string> {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(blob);
    });
  }

  async preFetchImages(urls: string[]): Promise<void> {
    console.log(`Starting background sync for ${urls.length} images...`);

    for (const url of urls) {
      const exists = await firstValueFrom(this.dbService.getByKey('imageStore', url));
      if (!exists && navigator.onLine) {
        await this.downloadAndCache(url);
      }
    }
    console.log('Sync complete.');
  }
}
