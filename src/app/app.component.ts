import { Component } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { NavigationEnd, Router } from '@angular/router';
import { filter, fromEvent, merge } from 'rxjs';
import { environment } from 'src/environments/environment';
import { StoreService } from './services/store.service';

@Component({
  selector: 'app-root',
  styles: [""],
  template: "<router-outlet></router-outlet>"
})
export class AppComponent {
  router$
  historyChange$

  constructor(private _title: Title, private _ss: StoreService, private _router:Router) {
    if (window.location.href.includes('test.')) {
      this._title.setTitle('Test Env')
    } else {
      this._title.setTitle(environment.production ? 'Mobility' : 'Localhost')
    }

    this.router$ = this._router.events.pipe(filter(event => event instanceof NavigationEnd)).subscribe(ev=>{
      document.body.classList.remove('no-scroll')

      this._ss.headerRelative = this._ss.headerAbsolute = this._ss.burgerMenuNoScroll = this._ss.burgerMenu = false
    })

  //  console.log(this._router.getCurrentNavigation())

    // this._ss.onlineObs$ = fromEvent(window, 'online')
    // this._ss.offlineObs$ = fromEvent(window, 'offline')

    // this._ss.connectionChangeSub$ = merge(this._ss.onlineObs$,this._ss.offlineObs$).subscribe(e=>{
    //   this._ss.isOnline = e.type == 'online' ? true : false;
    // })


  }
}
