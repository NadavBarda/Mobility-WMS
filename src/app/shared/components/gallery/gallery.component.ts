import {
  Component,
  Input,
  ViewEncapsulation,
  OnChanges,
  SimpleChanges,
  ChangeDetectionStrategy,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { InitDetail } from 'lightgallery/lg-events';
import { LightgalleryModule } from 'lightgallery/angular';
import lgZoom from 'lightgallery/plugins/zoom';
import { LightGallery } from 'lightgallery/lightgallery';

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
  changeDetection: ChangeDetectionStrategy.OnPush, // 2. Optimize performance
})
export class GalleryComponent implements OnChanges {
  @Input() images: GalleryImage[] = [];

  private lightGallery: null | LightGallery = null;

  settings = {
    counter: true,
    plugins: [lgZoom],
    download: true,
    mobileSettings: {
      controls: true,
      showCloseIcon: true,
      download: true,
    },
  };

  onInit = (detail: InitDetail): void => {
    this.lightGallery = detail.instance;
  };

  ngOnChanges(changes: SimpleChanges): void {
    // Only refresh if images actually changed and instance exists
    if (changes['images'] && !changes['images'].isFirstChange() && this.lightGallery) {
      setTimeout(() => {
        this.lightGallery.refresh();
      }, 0);
    }
  }

  openGallery(index: number = 0) {
    if (this.lightGallery) {
      this.lightGallery.openGallery(index);
    }
  }
}
