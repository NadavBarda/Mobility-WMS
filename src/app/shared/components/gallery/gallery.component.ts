import {
  Component,
  Input,
  ViewEncapsulation,
  OnChanges,
  SimpleChanges,
  ChangeDetectionStrategy,
  inject,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { InitDetail } from 'lightgallery/lg-events';
import { LightgalleryModule } from 'lightgallery/angular';
import lgZoom from 'lightgallery/plugins/zoom';
import { LightGallery } from 'lightgallery/lightgallery';
import { StoreService } from 'src/app/services/store.service';
import { HttpService } from '../../services/http.service';

// 1. Define a clear interface
export interface GalleryImage {
  src: string;
  thumb: string;
  alt: string;
}

@Component({
  selector: 'app-gallery',
  standalone: true,
  imports: [CommonModule, LightgalleryModule],
  templateUrl: './gallery.component.html',
  styleUrls: ['./gallery.component.scss'],
  encapsulation: ViewEncapsulation.None,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class GalleryComponent implements OnChanges {
  private httpService = inject(HttpService);

  constructor(private _ss: StoreService) {}
  @Input() images: GalleryImage[] = [];

  private lightGallery: null | LightGallery = null;

  settings = {
    counter: true,
    plugins: [lgZoom],
    download: true,
    controls: true,
    mobileSettings: {
      download: true,
      controls: true,
      showCloseIcon: true,
    },
  };

  onInit = (detail: InitDetail): void => {
    this.lightGallery = detail.instance;
    (this.lightGallery as any).el.addEventListener('lgAfterOpen', () => {
      const btn = document.querySelector('.lg-download');
      if (!btn || !btn.parentNode) return;
      const newBtn = btn.cloneNode(true);
      btn.parentNode.replaceChild(newBtn, btn);
      newBtn.addEventListener('click', (e) => {
        e.preventDefault();
        this.onDownload();
      });
    });
  };

  ngOnChanges(changes: SimpleChanges): void {
    if (!changes['images'] || changes['images'].isFirstChange() || !this.lightGallery) return;
    setTimeout(() => {
      this.lightGallery.refresh();
    }, 0);
  }

  openGallery(index: number = 0) {
    if (this.lightGallery) {
      this.lightGallery.openGallery(index);
    }
  }

  onDownload() {
    if (!this.lightGallery) return;
    const index = this.lightGallery.index;
    const image = this.images[index];
    if (image) {
      const src = image.src;
      this.httpService.downloadImg(src);
    }
  }
}
