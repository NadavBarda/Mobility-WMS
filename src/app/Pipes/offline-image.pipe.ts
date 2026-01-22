import { inject, Pipe, PipeTransform } from '@angular/core';
import { OfflineImageService } from '../shared/services/image-offline.service';

@Pipe({
  name: 'offlineImage',
  pure: true,
})
export class OfflineImagePipe implements PipeTransform {
  private imageService = inject(OfflineImageService);

  async transform(url: string | undefined | null): Promise<string> {
    if (!url) {
      return 'assets/img/placeholder.png';
    }
    return await this.imageService.getImageUrl(url);
  }
}
