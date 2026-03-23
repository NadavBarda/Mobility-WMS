import { Component } from '@angular/core';
import { FormBuilder, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';

import { Router } from '@angular/router';

import { CookieService } from 'ngx-cookie';
import { MaterialModule } from 'src/app/modules/material/material.module';
import { AlertService } from 'src/app/services/alert.service';
import { BottomPopupService } from 'src/app/services/bottom-popup.service';
import { StorageService } from 'src/app/services/storage.service';
import { StoreService } from 'src/app/services/store.service';
import { environment } from 'src/environments/environment';

@Component({
  template: `
    <mat-nav-list>
      <a mat-list-item (click)="navigateToDeveloperPage()">
        <span mat-line>
          <div class="flex justify-center gap">
            <mat-icon>code</mat-icon>
            Developer Page
          </div>
        </span>
      </a>
      <a mat-list-item (click)="addPasswordSkipCookieToDomain()">
        <span mat-line>
          <div class="flex justify-center gap">
            <mat-icon>cookie</mat-icon>
            Skip Password Check With Cookie
          </div>
        </span>
      </a>
      <a mat-list-item (click)="deleteAndReload()">
        <span mat-line>
          <div class="flex justify-center gap">
            <mat-icon>delete_forever</mat-icon>
            Delete localStorage And Reload
          </div>
        </span>
      </a>
      <a mat-list-item (click)="clearCache()">
        <span mat-line>
          <div class="flex justify-center gap">
            <mat-icon>broken_image</mat-icon>
            Clear Images Cache
          </div>
        </span>
      </a>
    </mat-nav-list>
  `,
  selector: 'app-home-developer-buttons',
  styles: [``],
  standalone: true,
  imports: [ReactiveFormsModule, FormsModule, MaterialModule],
})
export class HomeDeveloperButtonsComponent {
  constructor(
    private _cookies: CookieService,
    public router: Router,
    private bottomSheetRef: MatBottomSheetRef<HomeDeveloperButtonsComponent>,
    private _bottomPopup: BottomPopupService,
    private _storage: StorageService,
    private _alert: AlertService
  ) {}

  openLink(event: MouseEvent) {
    this.bottomSheetRef.dismiss();
    event.preventDefault();
  }

  navigateToDeveloperPage() {
    this.router.navigate(['developer-info']);
    this.bottomSheetRef.dismiss();
  }

  addPasswordSkipCookieToDomain() {
    const domain = environment.production ? 'mobilityltd' : 'localhost';
    this._cookies.put('skipPassword', 'true', { domain });
    this._bottomPopup.show('Cookie Added', {
      action: 'Close',
      options: { verticalPosition: 'top' },
    });
  }

  async deleteAndReload() {
    await this._storage.clearAllSavedData();
    location.reload();
  }

  async clearCache() {
    try {
      const names = await caches.keys();
      let imagesFound = false;

      for (const name of names) {
        if (!name.includes('images:cache') && !name.includes('images:age')) {
          continue;
        }

        const cache = await caches.open(name);
        const keys = await cache.keys();

        for (const request of keys) {
          await cache.delete(request);
        }

        imagesFound = true;
      }

      if (!imagesFound) {
        throw new Error('no images found');
      }

      this._alert.customAlert('Images Cache Cleared');
    } catch (err) {
      this._alert.customAlert('No Images Found');
      console.error(err);
    }
  }
}
