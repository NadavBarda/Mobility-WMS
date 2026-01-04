import {
  Component,
  Input,
  OnInit,
  OnDestroy,
  ViewEncapsulation,
  ElementRef,
  inject,
  OnChanges,
  SimpleChanges,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import PhotoSwipeLightbox from 'photoswipe/lightbox';
import PhotoSwipe from 'photoswipe';
import { HttpService } from '../../services/http.service';
import { StoreService } from '../../../services/store.service';

export interface GalleryImage {
  src: string;
  thumb: string;
  alt: string;
  width?: number;
  height?: number;
}

@Component({
  selector: 'app-galleryv2',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './galleryv2.component.html',
  styleUrls: ['./galleryv2.component.scss'],
  encapsulation: ViewEncapsulation.None,
})
export class Galleryv2Component implements OnInit, OnDestroy, OnChanges {
  private httpService = inject(HttpService);
  private storeService = inject(StoreService);
  private elementRef = inject(ElementRef);

  @Input() images: GalleryImage[] = [];
  lightbox: PhotoSwipeLightbox | null = null;

  ngOnInit(): void {
    this.initLightbox();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['images'] && changes['images'].currentValue) {
      this.loadImagesDimensions();
    }
  }

  loadImagesDimensions() {
    this.images.forEach((image) => {
      if (!image.width || !image.height) {
        const img = new Image();
        img.src = image.src;
        img.onload = () => {
          image.width = img.naturalWidth;
          image.height = img.naturalHeight;
        };
      }
    });
  }

  ngOnDestroy(): void {
    if (this.lightbox) {
      this.lightbox.destroy();
      this.lightbox = null;
    }
  }

  initLightbox() {
    this.lightbox = new PhotoSwipeLightbox({
      gallery: '#gallery--v2',
      children: 'a',
      pswpModule: PhotoSwipe,
      wheelToZoom: true,
    });

    this.lightbox.on('uiRegister', () => {
      this.lightbox?.pswp?.ui?.registerElement({
        name: 'download-button',
        order: 9,
        isButton: true,
        tagName: 'a',
        html: {
          isCustomSVG: true,
          inner: '<path d="M19 9h-4V3H9v6H5l7 7 7-7z M5 18v2h14v-2H5z"/>',
          outlineID: 'pswp__icons--download',
        },
        onClick: (event: any, el: any, pswp: any) => {
          this.onDownload(pswp);
        },
      });
    });

    this.lightbox.init();
  }

  onDownload(pswp: any) {
    const index = pswp.currIndex;
    const image = this.images[index];
    if (image) {
      const custServer = this.storeService.CustomerInformation.CustServer;
      let relativePath = image.src;
      if (relativePath.startsWith(custServer)) {
        relativePath = relativePath.replace(custServer, '');
      }

      const fileNameWithExt = relativePath.split('/').pop();
      if (fileNameWithExt) {
        const fileName = fileNameWithExt.split('.')[0];
        this.storeService.checkIfImageExistInServer(fileName).subscribe((res: any) => {
          if (res?.file) {
            const url = custServer + '/mobil/download-image/' + encodeURIComponent(res.file);
            this.httpService.downloadImg(url, fileName);
          }
        });
      }
    }
  }

  handleImageError(event: Event, image: GalleryImage) {
    const defaultImage = '/assets/images/logo.svg';
    const element = event.target as HTMLImageElement;

    if (element.src.includes(defaultImage)) return;

    element.src = defaultImage;
    image.src = defaultImage;
    image.thumb = defaultImage;

    const anchor = element.closest('a');
    if (anchor) {
      anchor.setAttribute('href', defaultImage);
      anchor.setAttribute('data-pswp-src', defaultImage);
    }
  }

  openGallery(index: number = 0) {
    if (this.lightbox) {
      this.lightbox.loadAndOpen(index);
    }
  }
}
