import { Component,OnInit} from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import {  FormBuilder } from '@angular/forms';
import {decompress} from 'lz-string';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.component.html',
  styleUrls: ['./admin.component.css']
})
export class AdminComponent implements OnInit {

  constructor(public _ss:StoreService,public router:Router,public _fb:FormBuilder){}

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

    history.back()

  }

  public MoveToDashbord(){
    this.router.navigate(['mobilitydashbord'])
  }

  public MoveToadminbizoahevra(){
    this.router.navigate(['admin-bizoa-hevra'])
  }

  public MoveToadminbizoaazmanot(){
    this.router.navigate(['admin-bizoa-azmanot'])
  }

  public MoveToadmindohotproducts(){

    this.router.navigate(['admin-dohot-products'])

  }

  public MoveToCake(){
    this.router.navigate(['admin-cake'])

  }

  public MoveToAdminActiv(){

    this.router.navigate(['admin-activ'])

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

      this.router.navigate(['admin-bizoa-teudot'])

    }


  }


  public CompanyChoosen(Company){

    this._ss.AdminCompanyTeudot = Company

    setTimeout(() => {
      this.router.navigate(['admin-bizoa-teudot'])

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

//=====================================================================================================================================================================================================================================================================>
//=====================================================================================================================================================================================================================================================================>

}
