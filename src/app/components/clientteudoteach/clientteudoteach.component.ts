import { Component,OnInit,HostListener,Inject} from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { decompress } from 'lz-string';
import { OneAllOrder } from '../dailyreporteach/dailyreporteach.component';
import { LoginResponse } from 'src/app/Interfaces/login-response';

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

  canReplicateTeuda

  public AllOrder = []

  public PopDuplicate = false

  public ConfirmPop = false

  agentInfo: LoginResponse = {}

  clientAllDocTypes

  DocTypePerClient = []

  AllDocTypesSave

  history = history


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

    if (!this._ss.EachClientEachOrder) {
      this.router.navigate(['clients'])
      return
    }

    this.agentInfo.ordon = Number(localStorage.getItem('ordon'))
    this.agentInfo.hazaon = Number(localStorage.getItem('hazaon'))
    this.agentInfo.reton = Number(localStorage.getItem('reton'))

    if (localStorage.getItem('AllDocTypesSave') !== null) {
      this.DocTypePerClient = []
      this.AllDocTypesSave = decompress(localStorage.getItem('AllDocTypesSave'))
      this.AllDocTypesSave = JSON.parse(this.AllDocTypesSave)

      const { Client_Id, TeudaCompany: company } = this.EachClientEachOrder[0]

      for (let x = 0; x < this.AllDocTypesSave.length; x++) {
        if (this.AllDocTypesSave[x].Company == company && this.AllDocTypesSave[x].ClientID == Client_Id) {
          this.DocTypePerClient.push(this.AllDocTypesSave[x])
        }
      }
    }


    const [{TeudaRemark,TeudaRemark1,TeudaRemark2,TeudaRemark3,TeudaRemark4,TeudaRemark5}] = this.EachClientEachOrder
    this.remarksArr = [TeudaRemark,TeudaRemark1,TeudaRemark2,TeudaRemark3,TeudaRemark4,TeudaRemark5]

    console.log('order:',this.EachClientEachOrder);

    this._ss.GetTeudotEach(this.EachClientEachOrder[0].TeudaRef).subscribe(
      (res:any) => {

        try {


          const {recordset} = res

          if (recordset?.length){

            this.canReplicateTeuda = JSON.parse(recordset[0].DATAString)
            console.log({rep:this.canReplicateTeuda});

          }
        } catch (error) {

        }


      }, err => {

      }
    )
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

  DuplicateOrder(Type) {

    this.AllOrder = []

    for (let x = 0; x < this.canReplicateTeuda.length; x++) {

      const order: OneAllOrder = {
        Stock: this.canReplicateTeuda[x].Stock,
        ProductId: this.canReplicateTeuda[x].ProductId,
        Product_Name: this.canReplicateTeuda[x].Product_Name,
        Price: this.canReplicateTeuda[x].Price,
        PermPrice: this.canReplicateTeuda[x].PermPrice,
        ItemPack: this.canReplicateTeuda[x].ItemPack,
        TeudaQuantity: this.canReplicateTeuda[x].TeudaQuantity,
        TeudaPackQuantity: this.canReplicateTeuda[x].TeudaPackQuantity,
        TeudaBonusQuantity: this.canReplicateTeuda[x].TeudaBonusQuantity,
        YehidotPrice: 0,
        ArizotPrice: 0,
        ItemBarcode: this.canReplicateTeuda[x].ItemBarcode,
        TeudaItemRemark: this.canReplicateTeuda[x].TeudaItemRemark,
        TeudaRemark: "תעודה משוכפלת",
        ChangePrice: this.canReplicateTeuda[x].ChangePrice,
        ChangeDiscount: this.canReplicateTeuda[x].ChangeDiscount,
        ItemPicName: this.canReplicateTeuda[x].ItemPicName,
        BD: this.canReplicateTeuda[x].BD,
        BP: this.canReplicateTeuda[x].BP,
        BM: this.canReplicateTeuda[x].BM,
        BS: this.canReplicateTeuda[x].BS,
        MinPrice: this.canReplicateTeuda[x].MinPrice,
        qt: this.canReplicateTeuda[x].qt,
        PKD: this.canReplicateTeuda[x].PKD,
        CPP: this.canReplicateTeuda[x].CPP,
        Ptve: this._ss.VersionNumber,
        Duplicate: "false",
        DuplicateOrder: "true",
        IfChangePriceOrDisc: this.canReplicateTeuda[x].IfChangePriceOrDisc,
        PriceInInput: this.canReplicateTeuda[x].Price,
        TeudaNum: new Date().getTime() + "000" + this._ss.AgentIdConnected
      }

      if (this._ss.CustomerInformation.CopyRemark === '1') {
        order.TeudaRemark = this.canReplicateTeuda[x].TeudaRemark
        order.TeudaRemark1 = this.canReplicateTeuda[x].TeudaRemark1
        order.TeudaRemark2 = this.canReplicateTeuda[x].TeudaRemark2
        order.TeudaRemark3 = this.canReplicateTeuda[x].TeudaRemark3
        order.TeudaRemark4 = this.canReplicateTeuda[x].TeudaRemark4
        order.TeudaRemark5 = this.canReplicateTeuda[x].TeudaTotalSumBeforeVat

        if (this._ss.CustomerInformation.CustNum == '61') {
          order.TeudaRemark5 = this._ss.roundNumberTo2Decimals(+order.TeudaRemark5 / 0.7)
        }
      }


      this.AllOrder.push(order)

    }

    console.log({allorder:this.AllOrder});

    localStorage.setItem("AllOrder" + this.EachClientEachOrder[0].Client_Id + Type + this.EachClientEachOrder[0].TeudaCompany, JSON.stringify(this.AllOrder))

    this.ConfirmPop = true
    this.PopDuplicate = false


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
