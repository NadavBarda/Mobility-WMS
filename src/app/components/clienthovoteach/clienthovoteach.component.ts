import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { Location } from '@angular/common';

@Component({
  selector: 'app-clienthovoteach',
  templateUrl: './clienthovoteach.component.html',
  styleUrls: ['./clienthovoteach.component.css']
})
export class ClienthovoteachComponent implements OnInit {

  constructor(public _ss:StoreService,public router:Router,public _fb:FormBuilder, public _location:Location) { }

  public form:FormGroup
  public EachClientEachHov = this._ss.EachClientEachHov

  public Admin

  ngOnInit(): void {

    window.scrollTo(0,0);

    if(localStorage.getItem("Admin")!==null){
      this.Admin = localStorage.getItem("Admin")
    }

    if(this._ss.CustNum === "10152.1"){
      this._ss.SeeArizot = false
    }

    if(this._ss.OneClientInfo === null){
      this.router.navigate(['clients'])
    }

    console.log(this._ss.OneClientInfoDebt)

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

public BackToClientHovot(){
  // this.router.navigate(['clienthovot'])
  this._location.back()
}

//==========================================================================================================================================================>

  // burgerMenu = false;
  // burgerMenuNoScroll = false;
  // headerRelative = false;

  // showHideMenu(value: boolean): void {
  //   this.burgerMenu = value;

  //   if (value) {
  //     this.headerRelative = value;
  //     this.burgerMenuNoScroll = value;
  //   } else {
  //     setTimeout(() => {
  //       this.headerRelative = value;
  //       this.burgerMenuNoScroll = value;
  //     }, 1000);
  //   }
  // }
}
