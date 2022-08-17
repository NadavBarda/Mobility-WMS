import { Component,OnInit,HostListener,Inject} from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { decompress } from 'lz-string';

@Component({
  selector: 'app-clientteudoteach',
  templateUrl: './clientteudoteach.component.html',
  styleUrls: ['./clientteudoteach.component.css']
})
export class ClientteudoteachComponent implements OnInit {

  constructor(public _ss:StoreService,public router:Router,public _fb:FormBuilder, @Inject(DOCUMENT) private document: Document){}

  public form:FormGroup
  public EachClientEachOrder = this._ss.EachClientEachOrder

  ngOnInit(): void {

    window.scrollTo(0, 0);

  //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
   if(this._ss.CustomerInformation === null){
    if(localStorage.getItem("CustomerInformation") !== null){
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
          this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
        }
      }
 //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

    if(this._ss.OneClientInfo === null){
      this.router.navigate(['clients'])
    }
    this.form = this._fb.group({
      Client_Name:["",Validators.required],
      Product_Name:["",Validators.required],
      Amount:["",Validators.required],
      Arizot:["",Validators.required],
      OrderBy:["",Validators.required],
      OrderByProducts:["",Validators.required],
      HearaForOrder:["",Validators.required],
      Anaha:["",Validators.required],
      Ahozim:["",Validators.required],
      TotalPrecentAllOrderSum:["",Validators.required],
      OrderType:["",Validators.required],
      OrderTypeBack:["",Validators.required],
      HearaForOrderProduct:["",Validators.required],
      AspakaDateForOrder:["",Validators.required],
      bonus:["",Validators.required],
      MahlakotType:["",Validators.required],

    }
   )

  }

//==========================================================================================================================================================>
//NAVIGATIONS NAVIGATIONS NAVIGATIONS NAVIGATIONS NAVIGATIONS

public BackToClientTeudot(){
  this.router.navigate(['clientteudot'])
}
//==========================================================================================================================================================>
//==========================================================================================================================================================>
//==========================================================================================================================================================>

  burgerMenu = false;
  burgerMenuNoScroll = false;
  headerRelative = false;

  showHideMenu(value: boolean): void {
    this.burgerMenu = value;

    if (value) {
      this.headerRelative = value;
      this.burgerMenuNoScroll = value;
    } else {
      setTimeout(() => {
        this.headerRelative = value;
        this.burgerMenuNoScroll = value;
      }, 1000);
    }
  }

}
