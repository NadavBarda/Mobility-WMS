import { Component } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { fromEvent, merge } from 'rxjs';
import { environment } from 'src/environments/environment';
import { StoreService } from './services/store.service';

@Component({
  selector: 'app-root',
  styles: [""],
  template: "<router-outlet></router-outlet>"
})
export class AppComponent {
  constructor(private _title: Title, private _ss: StoreService) {
    if (window.location.href.includes('test.')) {
      this._title.setTitle('Test Env')
    } else {
      this._title.setTitle(environment.production ? 'Mobility' : 'Localhost')
    }

    // this._ss.onlineObs$ = fromEvent(window, 'online')
    // this._ss.offlineObs$ = fromEvent(window, 'offline')

    // this._ss.connectionChangeSub$ = merge(this._ss.onlineObs$,this._ss.offlineObs$).subscribe(e=>{
    //   this._ss.isOnline = e.type == 'online' ? true : false;
    // })


  }
}
