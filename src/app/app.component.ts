import { Component, inject, OnInit } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { compress, decompress } from 'lz-string';
import { filter } from 'rxjs';
import { environment } from 'src/environments/environment';
import { AppStyleService } from './services/app-style.service';
import { StoreService } from './services/store.service';
import { OfflineImageService } from './shared/services/image-offline.service';
import { ClientService } from '@services/client.service';
import { ProductsDbService } from './shared/services/db/products.service';

@Component({
  selector: 'app-root',
  styles: [''],
  template: `<router-outlet></router-outlet>
    <app-loading></app-loading>
    <a
      href="https://wa.me/{{ _ss.whatsappNumber$ | async | unformatPhoneNumber }}"
      *ngIf="_ss.hasWhatsappIcon$ | async"
      target="_blank"
      rel="noopener noreferrer"
    >
      <img
        src="/assets/images/client-profile/whatsapp-icon.svg"
        class="whatsapp-icon"
        alt="image"
        [ngClass]="{ 'whatsapp-icon-moved': ['/branches-lookup'].includes(_router.url) }"
      />
    </a> `,
})
export class AppComponent implements OnInit {
  router$;
  historyChange$;

  _ss = inject(StoreService);
  _router = inject(Router);
  private _title = inject(Title);
  private _style = inject(AppStyleService);
  private offlineService = inject(OfflineImageService);
  private clientService = inject(ClientService);
  private productsDb = inject(ProductsDbService);

  constructor() {}

  ngOnInit() {
    localStorage.removeItem('AllClients');
    localStorage.removeItem('AllHovotHeaders');
    if (!this._ss.CustomerInformation) {
      const ls = localStorage.getItem('CustomerInformation');

      if (ls) {
        this._ss.CustomerInformation = JSON.parse(decompress(ls));
      }
    }

    this._style.handleInit();

    if (window.location.href.includes('test.')) {
      this._title.setTitle('Test Env');
    } else {
      this._title.setTitle(environment.production ? 'Mobility' : 'Localhost');
    }

    this.router$ = this._router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe(() => {
        document.body.classList.remove('no-scroll');

        window.scrollTo(0, 0);

        this._ss.headerRelative =
          this._ss.headerAbsolute =
          this._ss.burgerMenuNoScroll =
          this._ss.burgerMenu =
            false;
      });

    const minute = 1000 * 60;

    const hour = minute * 60;

    setInterval(() => {
      if (!this._ss.CustomerInformation) return;

      if (
        this._ss.CustomerInformation.UpdateLogic === '2' ||
        this._ss.CustomerInformation.UpdateLogic === '3'
      ) {
        this._ss.GetAllClients().subscribe(async (res) => {
          if (typeof res === 'string') return;
          await this.clientService.setClientsInDB(res.recordset);
        });
      }
    }, hour);

    setInterval(() => {
      if (!this._ss.CustomerInformation) return;

      if (
        this._ss.CustomerInformation.UpdateLogic === '2' ||
        this._ss.CustomerInformation.UpdateLogic === '3'
      ) {
        this._ss.GetAllProducts().subscribe({
          next: async (res) => {
            if (typeof res === 'string') return;

            await this.productsDb.saveProductsToDB(res.recordset);
          },
        });
      }
    }, hour + minute * 5);

    this.offlineService.syncStaticAssets().then(() => console.log('Static assets synced'));
  }
}
