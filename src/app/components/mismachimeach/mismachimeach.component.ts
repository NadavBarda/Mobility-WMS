import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormBuilder } from '@angular/forms';
import { MismachimService } from 'src/app/services/mismachim.service';

@Component({
  selector: 'app-mismachimeach',
  templateUrl: './mismachimeach.component.html',
  styleUrls: ['./mismachimeach.component.css']
})
export class MismachimeachComponent implements OnInit {

  constructor(public _ss:StoreService,public router:Router,public _fb:FormBuilder,public _mismachim:MismachimService) { }

  public EachClientEachOrder:any = []
  addressToDisplay = this._ss.OneClientInfo?.Address && this._ss.OneClientInfo?.CustCity
  ? `${this._ss.OneClientInfo.Address}, ${this._ss.OneClientInfo.CustCity}`
  : this._ss.OneClientInfo?.Address || this._ss.OneClientInfo?.CustCity || ''
  // If both undefined for some reason

  history = history

  ngOnInit(): void {

    if(this._ss.OneClientInfo === null){
      this.router.navigate(['clients'])
    }else{

      this._ss.GetOneTeudaAgentNew(this._mismachim.chosenMismachParameters,this._ss.OneClientInfo.company).subscribe(
        res=>{

          this.EachClientEachOrder = res
          this.EachClientEachOrder = this.EachClientEachOrder.recordset

        }
      )

    }

  }

  public BackToMismachim(){
    this.router.navigate(['mismachim'])
  }




}
