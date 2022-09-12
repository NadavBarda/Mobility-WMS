import { Component,OnInit,HostListener,Inject} from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import {  FormBuilder } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import {decompress} from 'lz-string';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {

  constructor(public _ss:StoreService,public router:Router,public _fb:FormBuilder, @Inject(DOCUMENT) private document: Document){}

  public HasMultipleCompanys
  public HasMultiplleCompanysPop
  public online
  public ShowCompanys

  ngOnInit(): void {

    window.scrollTo(0,0);

  //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
   if(this._ss.CustomerInformation === null){
    if(localStorage.getItem("CustomerInformation") !== null){
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
          this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
        }
      }
      if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {

        this._ss.UserNameConnected = localStorage.getItem('UserName')
        this._ss.AgentIdConnected = localStorage.getItem('AgentId')
      } else {
        this.router.navigate(['login'])
      }
 //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////


    this.HasMultipleCompanys = localStorage.getItem("HasMultipleCompanys")

    if(this.HasMultipleCompanys === "2"){

      if(localStorage.getItem("ShowCompanys")!== null){

        this.ShowCompanys = localStorage.getItem('ShowCompanys')
        this.ShowCompanys = JSON.parse(this.ShowCompanys)

      }else{
        this._ss.GetComppanys().subscribe(
          res=>{

            this.ShowCompanys = res
            this.ShowCompanys = this.ShowCompanys.recordset
            localStorage.setItem('ShowCompanys',JSON.stringify(this.ShowCompanys))

          }
        )
      }

    }

  }

//=====================================================================================================================================================================================================================================================================>
//=====================================================================================================================================================================================================================================================================>
public MoveToClients(){
  this.router.navigate(['clients'])
}

public BackToHome(){
  this.router.navigate(['home'])
}

  public BackToDohot(){

    this.router.navigate(['dohot'])

  }

  public MoveToDashbord(){
    this.router.navigate(['mobilitydashbord'])
  }

  public MoveToadminbizoahevra(){
    this.router.navigate(['adminbizoahevra'])
  }

  public MoveToadminbizoaazmanot(){
    this.router.navigate(['adminbizoaazmanot'])
  }

  public MoveToadmindohotproducts(){

    this.router.navigate(['admindohotproducts'])

  }

  public MoveToCake(){
    this.router.navigate(['admincake'])

  }

  public MoveToAdminActiv(){

    this.router.navigate(['adminactiv'])

  }


  public MoveToadminbizoateudot(){

    this.online = window.navigator.onLine;

    if(this.HasMultipleCompanys === "2" && this.online === true){

      this.HasMultiplleCompanysPop = true

      if(localStorage.getItem("ShowCompanys")!== null){

        this.ShowCompanys = localStorage.getItem('ShowCompanys')
        this.ShowCompanys = JSON.parse(this.ShowCompanys)

      }else{
        this._ss.GetComppanys().subscribe(
          res=>{
            this.ShowCompanys = res
            this.ShowCompanys = this.ShowCompanys.recordset
            localStorage.setItem('ShowCompanys',JSON.stringify(this.ShowCompanys))

          }
        )
      }

    }else{

      this.router.navigate(['adminbizoateudot'])

    }


  }


  public CompanyChoosen(Company){

    this._ss.AdminCompanyTeudot = Company

    setTimeout(() => {
      this.router.navigate(['adminbizoateudot'])

    }, 100);

  }

  public NoChoose(){

    this.HasMultiplleCompanysPop = false

  }
//------------------------------->
//------------------------------->
//------------------------------->
//------------------------------->
//------------------------------->
//------------------------------->
//------------------------------->
//------------------------------->
//------------------------------->
toogleInput = false;
showFilterPopup = false;
searchActive = false;
showHideFilterPopup(value): void {
  this.showFilterPopup = value;
}

searchFocus(value): void {
  this.searchActive = value;
}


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

//=====================================================================================================================================================================================================================================================================>
//=====================================================================================================================================================================================================================================================================>

}
