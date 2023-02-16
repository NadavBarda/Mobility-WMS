import { Component, OnInit } from '@angular/core';
import { DateAdapter } from '@angular/material/core';
import { Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { compress, decompress } from 'lz-string';
import { filter, fromEvent, merge } from 'rxjs';
import { environment } from 'src/environments/environment';
import { OnlineStatusService } from './services/online-status.service';
import { StoreService } from './services/store.service';

@Component({
  selector: 'app-root',
  styles: [''],
  template: `<router-outlet></router-outlet>`,
})
export class AppComponent implements OnInit {
  router$;
  historyChange$;

  constructor(
    private _title: Title,
    private _ss: StoreService,
    private _router: Router,
    // public _online:OnlineStatusService
  ) { }

  ngOnInit() {

    if (!this._ss.CustomerInformation){
      const ls = localStorage.getItem('CustomerInformation')

      if (ls){
        this._ss.CustomerInformation = JSON.parse(decompress(ls))
      }
    }

    if (this._ss.CustomerInformation?.MainColor && this._ss.CustomerInformation.MainColor !== '#f65944'){
      // if (this._ss.CustomerInformation.SpecificCompanyVersion === '1' && this.Admin === 'b2b') {
        const root: HTMLElement = document.querySelector(':root');

        if (root) {
          root.style.setProperty('--main-color', this._ss.CustomerInformation.MainColor);
          // root.style.setProperty('--main-color-alpha', '#4545ff70');
          // root.style.setProperty('--secondary-color', '#fff');
        }
      // }
    }

    if (window.location.href.includes('test.')) {
      this._title.setTitle('Test Env');
    } else {
      this._title.setTitle(environment.production ? 'Mobility' : 'Localhost');
    }

    this.router$ = this._router.events
      .pipe(filter((event) => event instanceof NavigationEnd))
      .subscribe((ev) => {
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

      if (this._ss.CustomerInformation.UpdateLogic === '2'
        || this._ss.CustomerInformation.UpdateLogic === '3') {
        this._ss.GetAllClients().subscribe((res: any) => {

          if (typeof res === 'string') return;

          localStorage.setItem('AllClients', compress(JSON.stringify(res.recordset)));
        });
      }
    }, hour);

    setInterval(() => {
      if (!this._ss.CustomerInformation) return;

      if (this._ss.CustomerInformation.UpdateLogic === '2'
        || this._ss.CustomerInformation.UpdateLogic === '3') {
        this._ss.GetAllProducts().subscribe({
          next: (res) => {

            if (typeof res === 'string') return;

            localStorage.setItem('AllProducts', compress(JSON.stringify(res.recordset)));
          },
        });
      }
    }, hour + minute * 5);

    //  console.log(this._router.getCurrentNavigation())

    // this._ss.onlineObs$ = fromEvent(window, 'online')
    // this._ss.offlineObs$ = fromEvent(window, 'offline')

    // this._ss.connectionChangeSub$ = merge(this._ss.onlineObs$,this._ss.offlineObs$).subscribe(e=>{
    //   this._ss.isOnline = e.type == 'online' ? true : false;
    // })
  }
}
