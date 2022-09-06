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


  public EachClientEachOrder = this._ss.EachClientEachOrder
  addressToDisplay = this._ss.OneClientInfo?.Address && this._ss.OneClientInfo?.CustCity
                      ? `${this._ss.OneClientInfo.Address}, ${this._ss.OneClientInfo.CustCity}`
                      : this._ss.OneClientInfo?.Address || this._ss.OneClientInfo?.CustCity || 'לא קיימת'
                      // If both undefined for some reason

  isRemarkPopupOpen = false
  remarksArr = []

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


    const [{TeudaRemark,TeudaRemark1,TeudaRemark2,TeudaRemark3,TeudaRemark4,TeudaRemark5}] = this.EachClientEachOrder
    this.remarksArr = [TeudaRemark,TeudaRemark1,TeudaRemark2,TeudaRemark3,TeudaRemark4,TeudaRemark5]

  }

  //can't have .filter in ngif in template
  areThereAnyRemarksAtAll(){
    return this.remarksArr.filter(rmrk=>rmrk).length
  }

  getRemarkHeader(i:number){
    switch (i) {
      case 0:
        return 'הערה ראשית'
      case 1:
        return 'הערה 1'
      case 2:
        return 'הערה 2'
      case 3:
        return 'הערה 3'
      case 4:
        return 'הערה 4'

      default:
        return 'הערה 5'
    }
  }

  handleRemarksPopupChangeDisplay(val:boolean){
    this.isRemarkPopupOpen = val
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
