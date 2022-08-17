import { Component } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { environment } from 'src/environments/environment';

@Component({
  selector: 'app-root',
  styles:[""],
  template:"<router-outlet></router-outlet>"
})
export class AppComponent {
  constructor(private _title:Title){
    if (window.location.href.includes('test.')){
      this._title.setTitle('Test Env')
    } else {
      this._title.setTitle(environment.production ? 'Mobility':'Localhost')
    }
  }
}
