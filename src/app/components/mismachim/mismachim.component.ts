import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-mismachim',
  templateUrl: './mismachim.component.html',
  styleUrls: ['./mismachim.component.css']
})
export class MismachimComponent implements OnInit {

  constructor(public _ss:StoreService,public router:Router,public _fb:FormBuilder) { }

  public AllMismachimClient

  history = history

  ngOnInit(): void {

    if(this._ss.OneClientInfo === null){
      this.router.navigate(['clients'])
    }else{


    if(this._ss.AllMismachimClient === null){

      this._ss.GetAllTeudotAgentNewClient(this._ss.OneClientInfo.ClientId).subscribe(
        res=>{

          this.AllMismachimClient = res
          this.AllMismachimClient = this.AllMismachimClient.recordset
          this._ss.AllMismachimClient = this.AllMismachimClient

        }
      )


    }else{

      this.AllMismachimClient = this._ss.AllMismachimClient
    }

    }


  }

//==========================================================================================================================================================>
//==========================================================================================================================================================>

  public BackToClientCard(){
    this.router.navigate(['clientcard'])
  }

  public MoveToMismachimEach(DocDocNum){

    this._ss.TeudaNumForMismachim = DocDocNum

      this.router.navigate(['mismachimeach'])

    }

//==========================================================================================================================================================>
//==========================================================================================================================================================>
//==========================================================================================================================================================>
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

//==========================================================================================================================================================>
//==========================================================================================================================================================>

}
