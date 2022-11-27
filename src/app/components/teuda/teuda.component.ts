import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { decompress } from 'lz-string';
import { fromEvent, Observable, Subscription } from 'rxjs';

@Component({
  selector: 'app-teuda',
  templateUrl: './teuda.component.html',
  styleUrls: ['./teuda.component.scss']
})
export class TeudaComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) { }

  public AllOrder = []
  public AllOrderSwitch
  public TotalSumOAllOrder = 0
  public TotalSumOAllOrderProfit = 0
  public TotalSumOAllOrderPlusVat = 0

  public showHideFirstStep = false
  public showHideSecondStep = false;
  public showHideThreeStep = false;
  public showHideFourStep = false;
  public orderProcess = false;
  public orderSuccess = false;
  public CancelOrder = false
  public orderError = false
  public SendOrder = false
  public SaveTeudaPop = false
  public DeleteProductPop = false
  public AllProductsSearch

  public HelpPriceArizot = 0

  public ChoosenDeleteProduct
  public ChoosenDeleteProductId
  public NewCart
  public CustDiscountShow = 0
  public CustDiscountShowVat = 0

  public StatusOrder = 0

  public online

  public Vorder = false

  public HearaNewOrder = ""

  public Date = new Date()

  public OrderStatusNumberSend = "0"
  public OrderStatusNumber = "0"

  public SupplyDateTeuda = this.Date.toISOString().toString().slice(0, 10)

  public SupplyAdressTeuda = ""

  public AllClientsHelp
  public AllClients = []
  public DailyOrder = []
  public DailyOrderAllorder

  public AAABBB = []

  public Admin
  public form = this._fb.group({
    Yehidot: ["", Validators.required],
    Arizot: ["", Validators.required],
    OrderBy: ["", Validators.required],
    OrderByProducts: ["", Validators.required],
    HearaForOrder: ["", Validators.required],
    HearaForOrder1: ["", Validators.required],
    HearaForOrder2: ["", Validators.required],
    HearaForOrder3: ["", Validators.required],
    HearaForOrder4: ["", Validators.required],
    HearaForOrder5: ["", Validators.required],
    ChangePrice: ["", Validators.required],
    ChangeDiscount: ["", Validators.required],
    TotalPrecentAllOrderSum: ["", Validators.required],
    HearaForOrderProduct: ["", Validators.required],
    AspakaDateForOrder: ["", Validators.required],
    Bonus: ["", Validators.required],
    ProductSearch: ["", Validators.required],
    Cd: ["", Validators.required],
    SupplyDate: [this.SupplyDateTeuda, Validators.required],
    HearaForOrderSelect: ["", Validators.required],
    SupplyAdress: ["", Validators.required],
    SelectHeara1: ["", Validators.required],
    SelectHeara2: ["", Validators.required],
    Email: ["", Validators.required],
    SupplyAdressSelect: ["", Validators.required],

  }
  )

  public ShowProfit

  public StockAlert = false

  public Pikadon = 0

  public AllOrderProfit = 0

  public BlockChange = 0

  public SelectHearotRes

  public SelectHearotRes1 = []

  public SelectHearotRes2 = []

  public TotalArizot = 0

  public long = '0'

  public alt = '0'

  public SelectHearotRessupply

  Mode = true

  teudanumToDisplay = ''

  requestErrorAndAllOrderLength = 'קיימת בעיה בשליחת ' +this._ss.DocTypeName+'. תעודתך נשמרה ותוכל לנסות לשלוח אותה שוב במועד מאוחר יותר.'
  requestDelayedButMaybePassed = this._ss.DocTypeName +' מספר '+this.teudanumToDisplay + ' מתעכבת בשליחה אך ייתכן שעברה בהצלחה. מומלץ לברר במערכת לגבי מצבה.'

  teudaRemark5ShowPrice

  ngOnInit(): void {

    console.log(this.Date);


    // this.Mode = navigator.onLine

    setTimeout(() => { this.Mode = navigator.onLine }, 1000)


    //TODO
    //? Check why this is here. Was date pipe not known to developer?
    //! Is necessary for db and following systems that are fed by it
    this.Date.setHours(this.Date.getHours() + 2);

    console.log({Doctype:this._ss.DocType});


    //  if (navigator.geolocation) {
    //       navigator.geolocation.getCurrentPosition((position)=>{
    //         this.long =  "" + position.coords.longitude + "";
    //         this.alt ="" + position.coords.latitude + "";
    //         console.log( position.coords.longitude);
    //         console.log( position.coords.latitude);

    //       });
    //   } else {
    //      console.log("No support for geolocation")
    //   }

    if (this._ss.DocType === null || this._ss.DocTypeName === null || this._ss.DocType === undefined || this._ss.DocTypeName === undefined) {

      this.router.navigate(["clients"])
    } else {

      if (this._ss.CustNum === '10348') {
        this._ss.Heara1 = 1
      }

      if (localStorage.getItem("Admin") !== null) {
        this.Admin = localStorage.getItem("Admin")
      }

      if (localStorage.getItem("ShowProfit") !== null) {
        this.ShowProfit = localStorage.getItem("ShowProfit")
      }

      const {AddToSupplyDate} = this._ss.CustomerInformation

      if (AddToSupplyDate && !/\D/.test(AddToSupplyDate)){

        const time = Intl.DateTimeFormat('en-IL',{hour: '2-digit', minute: 'numeric', second: 'numeric'}).format(new Date()).slice(0,2)

        let toSubtract = 0

        if (+time >= 0 && +time < 6){
          toSubtract = 1
        }

        this.SupplyDateTeuda = new Date(this.Date.getTime() + (1000 * 60 * 60 * 24 * (AddToSupplyDate - toSubtract))).toISOString().slice(0, 10)

        this.form.controls['SupplyDate'].setValue(this.SupplyDateTeuda)

      }

      this.online = window.navigator.onLine;

      window.scrollTo(0, 0);

      if (this._ss.OneClientInfo === null) {
        this.router.navigate(['clients'], {replaceUrl:true})
      }

      this.AllClientsHelp = decompress(localStorage.getItem('AllClients'))
      this.AllClientsHelp = JSON.parse(this.AllClientsHelp)

      for (let x = 0; x < this.AllClientsHelp.length; x++) {
        if (this._ss.OneClientInfo.company === this.AllClientsHelp[x].company) {
          this.AllClients.push(this.AllClientsHelp[x])
        }
      }

      if (localStorage.getItem("OrderStatus") !== null) {
        this.OrderStatusNumber = localStorage.getItem("OrderStatus")
        if (this._ss.CustNum === '10141') {
          this.OrderStatusNumber = '2'
        }

      }

      console.log({heara:"HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company});

      if (localStorage.getItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this.HearaNewOrder = localStorage.getItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      }
      if (localStorage.getItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        console.log('got heara1 from ls');
        this._ss.HearaNewOrder1 = localStorage.getItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      }
      if (localStorage.getItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this._ss.HearaNewOrder2 = localStorage.getItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      }
      if (localStorage.getItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this._ss.HearaNewOrder3 = localStorage.getItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      }
      if (localStorage.getItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this._ss.HearaNewOrder4 = localStorage.getItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      }
      if (localStorage.getItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this.SupplyDateTeuda = localStorage.getItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
        this.form.controls['SupplyDate'].setValue(this.SupplyDateTeuda)
      }

      if (localStorage.getItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {

        this.AllOrderSwitch = localStorage.getItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
        this.AllOrderSwitch = JSON.parse(this.AllOrderSwitch)

        this.AllOrder = this.AllOrderSwitch

        console.log(this.AllOrder);

        this.AllProductsSearch = this.AllProducts = this.AllOrder

        // TODO test the teuda check before production
        if (this._ss.CustomerInformation?.CheckStockBeforeSend === '1') {

          // For replication of teudot through teudoteach.
        if (this._ss.allProductsSearchForTeudaCheck) {
          // object instead of array for faster checking. always choose object if main goal is to find something.
            const productsObj = this._ss.allProductsSearchForTeudaCheck.reduce((prev, curr) => {
              prev[curr.ProductId] = curr
              return prev
            }, {})

            // console.log({search:this._ss.allProductsSearchForTeudaCheck,allprd:this.AllProducts,productsObj,prdobjlen:Object.keys(productsObj).length})

            for (const prd of this.AllProducts) {

              const prdCheck = productsObj[prd.ProductId]
              if (!prdCheck) {
                alert('פריט ' + prd.ProductId + ' אינו זמין יותר, אנא תקן את ההזמנה ונסה לשלוח שוב.')
                this.router.navigate(['products'])
                return
              }
                // 0 if falsy. 0 also falsy, but returns 0
              const itemTotalAmount = ((prdCheck.TeudaPackQuantity||0 + prdCheck.TeudaBonusPackQuantity||0) * prdCheck.ItemPack) + prdCheck.TeudaQuantity + prdCheck.TeudaBonusQuantity

              if (prdCheck.Stock < itemTotalAmount) {
                alert('פריט ' + prd.ProductId + ' חורג מהמלאי הזמין, אנא תקנו פריט זה לפני שליחת התעודה.')
                this.router.navigate(['products'])
                return
              }
              }

            } else {
              alert('לא ניתן לוודא מלאי או תקינות הזמנה, אנא נסו שנית')
              this.router.navigate(['products'])
              return
            }
          }



        for (let x = 0; x < this.AllProducts.length; x++) {
          this.TotalArizot += this.AllProducts[x].TeudaPackQuantity
        }

        this.GeneralFunction()

        if (localStorage.getItem("SelectHearot") === null) {
          this._ss.SelectHearot().subscribe({
            next: res => {

              this.SelectHearotRes = res
              this.SelectHearotRes = this.SelectHearotRes.recordset

              for (let x = 0; x < this.SelectHearotRes.length; x++) {
                if (this.SelectHearotRes[x].num === 1) {
                  this.SelectHearotRes1.push(this.SelectHearotRes[x])
                }
                if (this.SelectHearotRes[x].num === 2) {
                  this.SelectHearotRes2.push(this.SelectHearotRes[x])
                }
              }

              localStorage.setItem("SelectHearot", JSON.stringify(this.SelectHearotRes))

              this.SupplyAddressSelect()
            }, error: err => {
              this.SupplyAddressSelect()
            }
          }
          )
        } else {
          this.SupplyAddressSelect()
          this.SelectHearotRes = localStorage.getItem("SelectHearot")
          this.SelectHearotRes = JSON.parse(this.SelectHearotRes)

          for (let x = 0; x < this.SelectHearotRes.length; x++) {
            if (this.SelectHearotRes[x].num === 1) {
              this.SelectHearotRes1.push(this.SelectHearotRes[x])
            }
            if (this.SelectHearotRes[x].num === 2) {
              this.SelectHearotRes2.push(this.SelectHearotRes[x])
            }
          }
        }



      } else {
        this.router.navigate(['products'])
      }

    }

    console.log(this.AllOrder);


  }

  //==========================================================================================================================================================>

  changeSupplyTeuda(e: Event) {
    if (e.target instanceof HTMLInputElement) {
      this.SupplyDateTeuda = e.target.value

    }

    localStorage.setItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, (this.form.controls['SupplyDate'].value))
  }


  public CloseStockAlert() {
    this.StockAlert = false
  }

  public BackToProducts() {

    this.router.navigate(['products'])

  }

  public MoveToDailyReport() {

    this.router.navigate(['dailyreport'])
  }

  //==========================================================================================================================================================>
  public SupplyAddressSelect() {
    if (this._ss.CustomerInformation.SeeDeliveryOptions === 1) {

      this._ss.SelectHearotsupply().subscribe(
        res => {
          console.log(res);

          this.SelectHearotRessupply = res
          this.SelectHearotRessupply = this.SelectHearotRessupply.recordset


        }, err => {

        }
      )
    }
  }

  public GeneralFunction() {

    this.Pikadon = 0
    this.TotalSumOAllOrder = 0
    for (let x = 0; x < this.AllOrder.length; x++) {
      this.TotalSumOAllOrder += this.AllOrder[x].YehidotPrice
      this.TotalSumOAllOrder += this.AllOrder[x].ArizotPrice
      this.AllOrder[x].TeudaTotalRow = this.AllOrder[x].ArizotPrice + this.AllOrder[x].YehidotPrice
      this.Pikadon = this.Pikadon + this.AllOrder[x].TeudaPackQuantity * this.AllOrder[x].ItemPack * this.AllOrder[x].PKD
      this.Pikadon = this.Pikadon + this.AllOrder[x].TeudaQuantity * this.AllOrder[x].PKD

    }

    // this.TotalSumOAllOrder = this.TotalSumOAllOrder+this.Pikadon
    this.TotalSumOAllOrderPlusVat = this.TotalSumOAllOrder
    let y = 0
    y = this.TotalSumOAllOrder * this._ss.OneClientInfo.CustVat
    y /= 100
    this.TotalSumOAllOrderPlusVat += y

    this.CustDiscountShow = this.TotalSumOAllOrder
    let aa = this._ss.OneClientInfo.CustDiscount * this.TotalSumOAllOrder
    aa /= 100
    this.CustDiscountShow -= aa

    this.CustDiscountShowVat = this.CustDiscountShow
    let bb = 0
    bb = this.CustDiscountShow * this._ss.OneClientInfo.CustVat
    bb /= 100
    this.CustDiscountShowVat += y

    if (this._ss.DocType === 74 || this._ss.DocType === 7) {
      //מה קורה בתוך ההתניה
    } else {
      // CustOpenDebt + CustOpenChecks + sumallorder < CustMaxCredit || blockcustobligo ?
      if (this._ss.OneClientInfo.COD + this._ss.OneClientInfo.COC + this.TotalSumOAllOrder < this._ss.OneClientInfo.CMC || this._ss.OneClientInfo.BCO === 0) {

      } else {

        if (this._ss.OneClientInfo.BCO === 1 && this._ss.NoObligoCheck !== 1) {
          alert("התראה: חריגת אובליגו ")
        }

        if (this._ss.OneClientInfo.BCO === 2 && this._ss.NoObligoCheck !== 1) {
          alert(" חסימה עקב חריגת אובליגו ")
          this.router.navigate(['products'])
        }

      }
    }

    this.TotalSumOAllOrderProfit = this.TotalSumOAllOrder
    this.AllOrderProfit = 0
    for (let x = 0; x < this.AllOrder.length; x++) {

      this.AllOrder[x].CPPTotalRow = ((this.AllOrder[x].TeudaPackQuantity * this.AllOrder[x].ItemPack) + this.AllOrder[x].TeudaQuantity) * this.AllOrder[x].CPP
      this.AllOrderProfit = this.AllOrderProfit + this.AllOrder[x].CPPTotalRow

      if (this._ss.CustomerInformation.CopyRemark === '1'){
        this.HearaNewOrder = this.AllOrder[x].TeudaRemark
        this._ss.HearaNewOrder1 = this.AllOrder[x].TeudaRemark1
        this._ss.HearaNewOrder2 = this.AllOrder[x].TeudaRemark2
        this._ss.HearaNewOrder3 = this.AllOrder[x].TeudaRemark3
        this._ss.HearaNewOrder4 = this.AllOrder[x].TeudaRemark4
        this._ss.HearaNewOrder5 = this.AllOrder[x].TeudaRemark5
      }

    }

    this.teudaRemark5ShowPrice =  this.AllOrder?.[0]?.TeudaRemark5 || ""

    if (this.TotalSumOAllOrderProfit === 0) {
      this.TotalSumOAllOrderProfit = 1
    }
    this.TotalSumOAllOrderProfit = (this.TotalSumOAllOrderProfit - this.AllOrderProfit) / this.TotalSumOAllOrderProfit
    this.TotalSumOAllOrderProfit = this.TotalSumOAllOrderProfit * 100

  }

  //==========================================================================================================================================================>
  public SupplyDateFunction() {
    this.SupplyDateTeuda = this.form.controls['SupplyDate'].value

    this.form.controls['SupplyDate'].setValue(this.SupplyDateTeuda)


    localStorage.setItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, (this.form.controls['SupplyDate'].value))

  }

  public SupplyAdressFunction() {
    this.SupplyAdressTeuda = this.form.controls['SupplyAdress'].value

  }

  public SupplyAdressSelect() {
    this.SupplyAdressTeuda = this.form.controls['SupplyAdressSelect'].value

  }

  public CancelOrderFunction() {
    this.orderProcess = true
    this.CancelOrder = true
  }

  public NoCancelOrder() {
    this.orderProcess = false
    this.CancelOrder = false
  }

  public YesCancelOrder() {
    localStorage.removeItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
    if (localStorage.getItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
      localStorage.removeItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
    }
    if (localStorage.getItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
      localStorage.removeItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
    }
    if (localStorage.getItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
      localStorage.removeItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
    }
    if (localStorage.getItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
      localStorage.removeItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
    }
    if (localStorage.getItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
      localStorage.removeItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
    }
    if (localStorage.getItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
      localStorage.removeItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
    }

    this.BackToProducts()
  }

  public SendTeudaFunction() {

    if (this._ss.DocType == 170 && +this.TotalSumOAllOrder < +this.AllOrder[0].TeudaRemark5){

      const decision = confirm('סכום התעודה אינו תואם את הסכום הנדרש. האם להמשיך בכל זאת?')
      if (!decision) return

    }

    this.orderProcess = true
    this.SendOrder = true
  }

  public NoSendTeuda() {
    this.orderProcess = false
    this.SendOrder = false
  }

  public SaveTeudaFunction() {

    if (this._ss.DocType == 170 && +this.TotalSumOAllOrder < +this.AllOrder[0].TeudaRemark5){

      const decision = confirm('סכום התעודה אינו תואם את הסכום הנדרש. האם להמשיך בכל זאת?')
      if (!decision)return
    }

    this.SaveTeudaPop = true

  }

  public SaveTeuda() {

    this.router.navigate(['clients'])

  }

  public NoSaveTeuda() {

    this.SaveTeudaPop = false

  }
  //==========================================================================================================================================================>
  public prevent(e) {
    e.preventDefault();
  }
  //==========================================================================================================================================================>

  public DeleteProductFromTeuda(id, name) {

    this.ChoosenDeleteProductId = id
    this.ChoosenDeleteProduct = name
    this.DeleteProductPop = true

  }
  //==========================================================================================================================================================>
  public DeleteProduct() {

    this.AllOrder.splice(this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === this.ChoosenDeleteProductId)), 1);

    this.AllProductsSearch = this.AllOrder

    this.AllProducts = this.AllOrder

    localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
    if (this.AllOrder.length === 0) {
      localStorage.removeItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      if (localStorage.getItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        localStorage.removeItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      }
      if (localStorage.getItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        localStorage.removeItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      }
      if (localStorage.getItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        localStorage.removeItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      }
      if (localStorage.getItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        localStorage.removeItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      }
      if (localStorage.getItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        localStorage.removeItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      }
      if (localStorage.getItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        localStorage.removeItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      }
      this.BackToProducts()
    }

    this.GeneralFunction()

    this.DeleteProductPop = false

  }

  public NoDeleteProduct() {

    this.DeleteProductPop = false

  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  public SelectHearaTeuda1() {

    this._ss.HearaNewOrder1 = this.form.controls['SelectHeara1'].value

  }

  public SelectHearaTeuda2() {

    this._ss.HearaNewOrder2 = this.form.controls['SelectHeara2'].value
  }
  //==========================================================================================================================================================>
  public HearaForOrder() {
    this.HearaNewOrder = this.form.controls['HearaForOrder'].value

    localStorage.setItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, (this.form.controls['HearaForOrder'].value))
    this.AllProducts = this.AllOrder

  }

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  public HearaExtra = []

  public CheckHeara(val) {

    if (val === 1) {

      let data = this.HearaExtra.find(ob => ob.Heara === val);

      if (data !== undefined) {

        this.HearaExtra.splice(this.HearaExtra.indexOf(this.HearaExtra.find(ob => ob.Heara === val)), 1);
        document.getElementById('heara1').style.backgroundColor = null
      } else {
        this.HearaExtra.push({ Heara: 1, HearaCommet: "הנחה 2 אחוז מזומן" })
        document.getElementById('heara1').style.backgroundColor = 'green'
      }

    }

    if (val === 2) {

      let data = this.HearaExtra.find(ob => ob.Heara === val);

      if (data !== undefined) {

        this.HearaExtra.splice(this.HearaExtra.indexOf(this.HearaExtra.find(ob => ob.Heara === val)), 1);
        document.getElementById('heara2').style.backgroundColor = null

      } else {

        this.HearaExtra.push({ Heara: 2, HearaCommet: "יש לאסוף תשלום" })
        document.getElementById('heara2').style.backgroundColor = 'green'
      }

    }


    if (val === 3) {

      let data = this.HearaExtra.find(ob => ob.Heara === val);

      if (data !== undefined) {

        this.HearaExtra.splice(this.HearaExtra.indexOf(this.HearaExtra.find(ob => ob.Heara === val)), 1);
        document.getElementById('heara3').style.backgroundColor = null

      } else {

        this.HearaExtra.push({ Heara: 3, HearaCommet: "טעימות לשים מדבקות" })
        document.getElementById('heara3').style.backgroundColor = 'green'
      }

    }


    if (val === 4) {

      let data = this.HearaExtra.find(ob => ob.Heara === val);

      if (data !== undefined) {

        this.HearaExtra.splice(this.HearaExtra.indexOf(this.HearaExtra.find(ob => ob.Heara === val)), 1);
        document.getElementById('heara4').style.backgroundColor = null

      } else {

        this.HearaExtra.push({ Heara: 4, HearaCommet: "החלפה ללא מדבקות" })
        document.getElementById('heara4').style.backgroundColor = 'green'
      }

    }

    if (val === 5) {

      let data = this.HearaExtra.find(ob => ob.Heara === val);

      if (data !== undefined) {

        this.HearaExtra.splice(this.HearaExtra.indexOf(this.HearaExtra.find(ob => ob.Heara === val)), 1);
        document.getElementById('heara5').style.backgroundColor = null

      } else {

        this.HearaExtra.push({ Heara: 5, HearaCommet: "אין להוריד סחורה ללא קבלת תשלום" })
        document.getElementById('heara5').style.backgroundColor = 'green'
      }

    }

  }

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  public HearaForOrder1() {

    this._ss.HearaNewOrder1 = this.form.controls['HearaForOrder1'].value

    localStorage.setItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, (this.form.controls['HearaForOrder1'].value))

  }
  public HearaForOrder2() {

    this._ss.HearaNewOrder2 = this.form.controls['HearaForOrder2'].value

    localStorage.setItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, (this.form.controls['HearaForOrder2'].value))

  }
  public HearaForOrder3() {

    this._ss.HearaNewOrder3 = this.form.controls['HearaForOrder3'].value

    localStorage.setItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, (this.form.controls['HearaForOrder3'].value))

  }
  public HearaForOrder4() {

    this._ss.HearaNewOrder4 = this.form.controls['HearaForOrder4'].value

    localStorage.setItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, (this.form.controls['HearaForOrder4'].value))

  }
  public HearaForOrder5() {

    this._ss.HearaNewOrder5 = this.form.controls['HearaForOrder5'].value

    localStorage.setItem("HearaNewOrder5" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, (this.form.controls['HearaForOrder5'].value))

  }
  //==========================================================================================================================================================>
  public ClientsPage() {
    this.router.navigate(['clients'])
    localStorage.removeItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
    if (localStorage.getItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
      localStorage.removeItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
    }
    if (localStorage.getItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
      localStorage.removeItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
    }
    if (localStorage.getItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
      localStorage.removeItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
    }
    if (localStorage.getItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
      localStorage.removeItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
    }
    if (localStorage.getItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
      localStorage.removeItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
    }
    if (localStorage.getItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
      localStorage.removeItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
    }

  }

  public ClientsPageError() {
    this.router.navigate(['clients'])
  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  public YehidotPlus(Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, qt, BS) {

    if (qt === 1 || qt === 2) {

    } else {
      this.form.controls['Arizot'].reset()
      this.form.controls['Yehidot'].reset()

      let check = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack + this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity

      if (BS === 1 && Stock === check) {
        this.form.controls['Arizot'].reset()
        this.form.controls['Yehidot'].reset()
        this.StockAlert = true
      } else {
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity += 1
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].YehidotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

      }
      this.GeneralFunction()
    }



  }

  //==========================================================================================================================================================>

  public YehidotMinus(Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, qt, BS) {

    if (qt === 1 || qt === 2) {

    } else {

      this.form.controls['Arizot'].reset()
      this.form.controls['Yehidot'].reset()

      if (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity !== 0) {

        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity -= 1
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].YehidotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity * Price
        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
        if (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity === 0 && this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity === 0) {
          this.AllOrder.splice(this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId)), 1);
          this.AllProducts = this.AllOrder
          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
          if (this.AllOrder.length === 0) {
            localStorage.removeItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            if (localStorage.getItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
              localStorage.removeItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            }
            if (localStorage.getItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
              localStorage.removeItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            }
            if (localStorage.getItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
              localStorage.removeItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            }
            if (localStorage.getItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
              localStorage.removeItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            }
            if (localStorage.getItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
              localStorage.removeItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            }
            if (localStorage.getItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
              localStorage.removeItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            }
            this.BackToProducts()
          }
        }

        this.GeneralFunction()

      }

    }



  }

  //==========================================================================================================================================================>

  public ArizotPlus(Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, qt, BS) {

    if (qt === 1 || qt === 3) {

    } else {

      this.form.controls['Arizot'].reset()
      this.form.controls['Yehidot'].reset()

      let check = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack + this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity + ItemPack

      if (BS === 1 && Stock < check) {
        this.form.controls['Arizot'].reset()
        this.form.controls['Yehidot'].reset()
        this.StockAlert = true

      } else {
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity += 1
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

      }
      this.GeneralFunction()
    }
  }

  //==========================================================================================================================================================>

  public ArizotMinus(Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, qt, BS) {

    if (qt === 1 || qt === 3) {

    } else {

      this.form.controls['Arizot'].reset()
      this.form.controls['Yehidot'].reset()


      if (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity !== 0) {

        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity -= 1
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice * Price
        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        if (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity === 0 && this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity === 0) {
          this.AllOrder.splice(this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId)), 1);
          this.AllProducts = this.AllOrder

          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
          if (this.AllOrder.length === 0) {
            localStorage.removeItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            if (localStorage.getItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
              localStorage.removeItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            }
            if (localStorage.getItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
              localStorage.removeItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            }
            if (localStorage.getItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
              localStorage.removeItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            }
            if (localStorage.getItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
              localStorage.removeItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            }
            if (localStorage.getItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
              localStorage.removeItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            }
            if (localStorage.getItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
              localStorage.removeItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            }
            this.BackToProducts()
          }
        }

        this.GeneralFunction()

      }

    }


  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  public YehidotInput(Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, qt, BS) {

    if (qt === 1 || qt === 2) {

    } else {

      if (BS === 1 && Stock < this.form.controls['Yehidot'].value + (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack)) {
        this.StockAlert = true
        this.form.controls['Arizot'].reset()
        this.form.controls['Yehidot'].reset()
      } else {
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity = this.form.controls['Yehidot'].value
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].YehidotPrice = +this.form.controls['Yehidot'].value * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

      }
      if (this.form.controls['Yehidot'].value === null) {
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity = 0
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].YehidotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

      }

      this.GeneralFunction()

    }

  }
  //==========================================================================================================================================================>
  public ArizotInput(Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, qt, BS) {

    if (qt === 1 || qt === 3) {

    } else {

      if (BS === 1 && Stock < +this.form.controls['Arizot'].value * ItemPack + this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity) {
        this.StockAlert = true
        this.form.controls['Arizot'].reset()
        this.form.controls['Yehidot'].reset()
      } else {
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity = this.form.controls['Arizot'].value
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

      }

      if (this.form.controls['Arizot'].value === null) {

        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity = 0
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

      }

      this.GeneralFunction()
    }
  }

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  public GeneraldiscountClient() {
    this._ss.OneClientInfo.CustDiscount = this.form.controls['Cd'].value

    if (this.form.controls['Cd'].value === null || this.form.controls['Cd'].value.length === 0 || this.form.controls['Cd'].value === undefined) {
      this._ss.OneClientInfo.CustDiscount = 0
    }
    this.GeneralFunction()
  }
  //==========================================================================================================================================================>
  public OrderGood = false
  public DrivingTruckPop = true
  public BackArrowPop = true
  public OrderInProgressLine

  timeLeft: number = 30;
  interval;

  public ResForConfirmedOrder

  // public SendTeuda(){

  //   if(this._ss.CustNum === '10159'){
  //     for(let x =0;x<this.HearaExtra.length;x++){
  //       this.HearaNewOrder = this.HearaNewOrder + "-" + this.HearaExtra[x].HearaCommet
  //     }
  //   }

  //   if(this._ss.Heara1 === 1 && this._ss.HearaNewOrder1 === ""){
  //     alert("חייב להזין הערה 1 ")
  //   }
  //   else if(this._ss.Heara2 === 1 && this._ss.HearaNewOrder2 === ""){
  //     alert("חייב להזין הערה 2 ")
  //   }
  //   else if(this._ss.Heara3 === 1 && this._ss.HearaNewOrder3 === ""){
  //     alert("חייב להזין הערה 3 ")
  //   }
  //   else if(this._ss.Heara4 === 1 && this._ss.HearaNewOrder4 === ""){
  //     alert("חייב להזין הערה 4 ")
  //   }else{
  //     this.showHideFourStep = false
  //     this.SendOrder = false
  //     this.orderProcess = true
  //     this.orderSuccess = true

  //     this._ss.OrderInProcess = true

  //     // localStorage.setItem("LastOrder"+this._ss.OneClientInfo.ClientId+this._ss.DocType+this._ss.OneClientInfo.company,JSON.stringify(this.AllOrder))

  //     this.OrderInProgressLine = "מכין נתונים"

  //     this.interval = setInterval(() => {
  //       if(this.timeLeft > 0) {
  //         this.timeLeft--;
  //       } else {
  //         this.timeLeft = 30;
  //       }
  //     },1000)

  //     this.BackArrowPop = false
  //     setTimeout(() => {

  //       if(this.orderError === false && this.OrderGood === false){
  //         this.orderError = true
  //         this.OrderGood = false
  //         this.DrivingTruckPop = false
  //         this.BackArrowPop = true
  //         this._ss.OrderInProcess = false
  //       }


  //     }, 30000);

  //     //--------------------------------------------------->
  //     for(let x =0;x<this.AllOrder.length;x++){


  //     if(this.AllOrder[x].Duplicate !== "false"){
  //       this.AllOrder[x].ProductId = this.AllOrder[x].Duplicate
  //     }

  //       this.AllOrder[x].TeudaType = this._ss.DocType
  //       this.AllOrder[x].Client_Id = this._ss.OneClientInfo.ClientId
  //       this.AllOrder[x].TeudaCreateDate = this.Date

  //       // this.AllOrder[x].ProductId =  this.AllOrder[x].ProductIdNoChange
  //       this.AllOrder[x].TeudaLineNum = x+1
  //       this.AllOrder[x].ProductName =  this.AllOrder[x].Product_Name
  //       this.AllOrder[x].TeudaQuantity = this.AllOrder[x].TeudaQuantity
  //       this.AllOrder[x].TeudaPackQuantity = this.AllOrder[x].TeudaPackQuantity
  //       this.AllOrder[x].TeudaBonusQuantity =  this.AllOrder[x].TeudaBonusQuantity
  //       this.AllOrder[x].TeudaBonusPackQuantity = 0
  //       this.AllOrder[x].TeudaPrice =this.AllOrder[x].PermPrice
  //       this.AllOrder[x].TeudaItemNetPrice = this.AllOrder[x].Price
  //       this.AllOrder[x].TeudaItemProfit = ((this.AllOrder[x].Price - this.AllOrder[x].CPP)/(this.AllOrder[x].Price))*100
  //       this.AllOrder[x].TeudaItemDiscount = 0
  //       this.AllOrder[x].TeudaItemRemark = this.AllOrder[x].TeudaItemRemark
  //       this.AllOrder[x].TeudaRemark = this.HearaNewOrder
  //       this.AllOrder[x].TeudaTotalRow = this.AllOrder[x].YehidotPrice + this.AllOrder[x].ArizotPrice
  //       this.AllOrder[x].TeudaTotalSumBrouto = 0
  //       this.AllOrder[x].TeudaTotalSumBeforeVat = 0
  //       this.AllOrder[x].TeudaTotalSumVat = this.TotalSumOAllOrderPlusVat - this.TotalSumOAllOrder
  //       this.AllOrder[x].TeudaTotalSum = 0
  //       this.AllOrder[x].TeudaProfit = this.TotalSumOAllOrderProfit
  //       this.AllOrder[x].TeudaSupplyDate = this.SupplyDateTeuda
  //       this.AllOrder[x].TeudaVat = this._ss.OneClientInfo.CustVat
  //       this.AllOrder[x].TeudaDiscount = 0
  //       this.AllOrder[x].TeudaAgent = this._ss.AgentIdConnected
  //       this.AllOrder[x].CartId = 0
  //       this.AllOrder[x].Client_Name = this._ss.OneClientInfo.Client_Name
  //       this.AllOrder[x].Arizot = this.AllOrder[x].TeudaPackQuantity
  //       this.AllOrder[x].Amount = this.AllOrder[x].TeudaQuantity
  //       this.AllOrder[x].User_Name = this._ss.UserNameConnected
  //       this.AllOrder[x].TeudaStatus = ""
  //       this.AllOrder[x].PrintStatus = ""
  //       this.AllOrder[x].EmailStatus = ""
  //       this.AllOrder[x].CustEmail = ""
  //       this.AllOrder[x].TeudaNumDupFrom = ""
  //       this.AllOrder[x].TuedaErpDocNum = ""
  //       this.AllOrder[x].TeuddaErpErrMessage = ""
  //       this.AllOrder[x].TeudaRemark1 = this._ss.HearaNewOrder1
  //       this.AllOrder[x].TeudaRemark2 = this._ss.HearaNewOrder2
  //       this.AllOrder[x].TeudaRemark3 = this._ss.HearaNewOrder3
  //       this.AllOrder[x].TeudaRemark4 = this._ss.HearaNewOrder4
  //       this.AllOrder[x].TeudaRemark5 = ""
  //       this.AllOrder[x].TeudaDeliveryAddr = this._ss.OneClientInfo.Address
  //       this.AllOrder[x].TeudaDeliveryCity = this._ss.OneClientInfo.CustCity
  //       this.AllOrder[x].TeudaRef = ""
  //       this.AllOrder[x].TeudaCompany = ""
  //       this.AllOrder[x].TeudaUnitPerPack = this.AllOrder[x].ItemPack
  //       // this.AllOrder[x].IfChangePriceOrDisc = 0
  //       this.AllOrder[x].TotalLines = this.AllOrder.length
  //       this.AllOrder[x].PicName = ""
  //       this.AllOrder[x].Stock = this.AllOrder[x].Stock
  //       this.AllOrder[x].Longitude = ""
  //       this.AllOrder[x].Latitude = ""
  //       this.AllOrder[x].TeudaUnitPerPack = this.AllOrder[x].ItemPack
  //       this.AllOrder[x].ItemBarcode = this.AllOrder[x].ItemBarcode
  //       this.AllOrder[x].TeudaTypeName = this._ss.DocTypeName
  //       this.AllOrder[x].TeudaCompany = this._ss.OneClientInfo.company
  //       this.AllOrder[x].Tve = this._ss.VersionNumber
  //       this.AllOrder[x].Sent = "Regular"
  //     }

  //     for(let x =0;x<this.AllOrder.length;x++){

  //       this.AllOrder[x].TeudaTotalSumBrouto = this.TotalSumOAllOrder
  //       this.AllOrder[x].TeudaDiscount = this._ss.OneClientInfo.CustDiscount
  //       let y = 100 -this._ss.OneClientInfo.CustDiscount
  //        y *= this.TotalSumOAllOrder
  //       y/=100
  //       this.AllOrder[x].TeudaTotalSumBeforeVat = y

  //       let z = this._ss.OneClientInfo.CustVat / 100
  //       z *=  this.AllOrder[x].TeudaTotalSumBeforeVat
  //       this.AllOrder[x].TeudaTotalSumVat = z
  //       this.AllOrder[x].TeudaTotalSum = this.AllOrder[x].TeudaTotalSumBeforeVat + this.AllOrder[x].TeudaTotalSumVat

  //     }

  //     for(let x =0;x<this.AllOrder.length;x++){

  //       if(this.AllOrder[x].DuplicateOrder === "true"){
  //         this.OrderStatusNumberSend = "5"
  //       }

  //       if(this.AllOrder[x].Price !== this.AllOrder[x].PermPrice){
  //         let y = this.AllOrder[x].PermPrice - this.AllOrder[x].Price
  //         y /= this.AllOrder[x].PermPrice
  //         y *=100
  //         this.AllOrder[x].TeudaItemDiscount = y
  //         // this.AllOrder[x].IfChangePriceOrDisc = 1
  //         if(this.OrderStatusNumber === "2"){
  //           this.OrderStatusNumberSend = "2"
  //         }

  //       }

  //     }

  //     //remove alt letters
  //     for(let x =0;x<this.AllOrder.length;x++){
  //    for (let y = 0 ;y<this.AllOrder[x].TeudaRemark.length ;y++){
  //     if(this.AllOrder[x].TeudaRemark.toString().slice(y,y+1)=== "," ||this.AllOrder[x].TeudaRemark.toString().slice(y,y+1)=== "&"){
  //       this.AllOrder[x].TeudaRemark = this.AllOrder[x].TeudaRemark.slice(0,y ) +  this.AllOrder[x].TeudaRemark.slice( y+1,this.AllOrder[x].TeudaRemark.length);

  //       }

  //      }

  //     }

  //     for(let x =0;x<this.AllOrder.length;x++){
  //       for (let y = 0 ;y<this.AllOrder[x].TeudaItemRemark.length ;y++){
  //        if(this.AllOrder[x].TeudaItemRemark.toString().slice(y,y+1)=== "," || this.AllOrder[x].TeudaItemRemark.toString().slice(y,y+1)=== "&"){
  //          this.AllOrder[x].TeudaItemRemark = this.AllOrder[x].TeudaItemRemark.slice(0,y ) +  this.AllOrder[x].TeudaItemRemark.slice( y+1,this.AllOrder[x].TeudaItemRemark.length );

  //          }

  //         }

  //        }

  //        for(let x =0;x<this.AllOrder.length;x++){
  //         for (let y = 0 ;y<this.AllOrder[x].Client_Name.length ;y++){
  //          if(this.AllOrder[x].Client_Name.toString().slice(y,y+1)=== "," || this.AllOrder[x].Client_Name.toString().slice(y,y+1)=== "&"){
  //            this.AllOrder[x].Client_Name = this.AllOrder[x].Client_Name.slice(0,y ) +  this.AllOrder[x].Client_Name.slice( y+1,this.AllOrder[x].Client_Name.length );

  //            }

  //           }

  //          }

  //          for(let x =0;x<this.AllOrder.length;x++){
  //           for (let y = 0 ;y<this.AllOrder[x].Product_Name.length ;y++){
  //            if(this.AllOrder[x].Product_Name.toString().slice(y,y+1)=== "," || this.AllOrder[x].Product_Name.toString().slice(y,y+1)=== "&"){
  //              this.AllOrder[x].Product_Name = this.AllOrder[x].Product_Name.slice(0,y ) +  this.AllOrder[x].Product_Name.slice( y+1,this.AllOrder[x].Product_Name.length );

  //              }

  //             }

  //            }

  //            for(let x =0;x<this.AllOrder.length;x++){
  //             for (let y = 0 ;y<this.AllOrder[x].TeudaDeliveryAddr.length ;y++){
  //              if(this.AllOrder[x].TeudaDeliveryAddr.toString().slice(y,y+1)=== "," || this.AllOrder[x].TeudaDeliveryAddr.toString().slice(y,y+1)=== "&"){
  //                this.AllOrder[x].TeudaDeliveryAddr = this.AllOrder[x].TeudaDeliveryAddr.slice(0,y ) +  this.AllOrder[x].TeudaDeliveryAddr.slice( y+1,this.AllOrder[x].TeudaDeliveryAddr.length );

  //                }

  //               }

  //              }

  //              for(let x =0;x<this.AllOrder.length;x++){
  //               for (let y = 0 ;y<this.AllOrder[x].TeudaDeliveryCity.length ;y++){
  //                if(this.AllOrder[x].TeudaDeliveryCity.toString().slice(y,y+1)=== "," || this.AllOrder[x].TeudaDeliveryCity.toString().slice(y,y+1)=== "&"){
  //                  this.AllOrder[x].TeudaDeliveryCity = this.AllOrder[x].CustCity.slice(0,y ) +  this.AllOrder[x].TeudaDeliveryCity.slice( y+1,this.AllOrder[x].TeudaDeliveryCity.length );

  //                  }

  //                 }

  //                }

  //   //--------------------------------------------------->

  //   let date = new Date();

  //   let intDate = +new Date();

  //   this.NewCart = JSON.stringify(intDate)

  //   this.NewCart = this.NewCart+"000"+this._ss.AgentIdConnected

  //   this.OrderInProgressLine = "מספר תעודה" + this.NewCart + "אנא המתן"

  //     for(let x = 0 ;x<this.AllOrder.length;x++){
  //       this.AllOrder[x].TeudaNum = this.NewCart
  //     }
  //       this._ss.AllOrderString({
  //         DATAString:JSON.stringify(
  //           this.AllOrder),
  //           TeudaType:this._ss.DocType,
  //           TeudaNum:this.NewCart,
  //           AgentID:this._ss.AgentIdConnected,
  //           Client_Name:this._ss.OneClientInfo.Client_Name,
  //           TeudaTotalSum:this.TotalSumOAllOrder,
  //           TotalLines:this.AllOrder.length,
  //           TeudaRemark:this.HearaNewOrder,
  //           Company:this._ss.OneClientInfo.company,
  //           Status:this.OrderStatusNumberSend
  //         }).subscribe(
  //         res=>{

  //           this.OrderInProgressLine = "שולח תעודה"

  //           setTimeout(() => {

  //             this._ss.CheckConfirmedOrder(this.NewCart).subscribe(
  //               res=>{

  //                 this.ResForConfirmedOrder = res
  //                 this.ResForConfirmedOrder = this.ResForConfirmedOrder.recordset

  //                 setTimeout(() => {
  //                   if(this.ResForConfirmedOrder.length === 0|| this.ResForConfirmedOrder === null|| this.ResForConfirmedOrder === undefined){

  //                     this.orderError = true
  //                     this.OrderGood = false
  //                     this.DrivingTruckPop = false
  //                     this.BackArrowPop = true
  //                     this._ss.OrderInProcess = false

  //                   }else{

  //                     if(localStorage.getItem('DailyOrder')!==null){

  //                       this.DailyOrderAllorder = localStorage.getItem('DailyOrder')
  //                       this.DailyOrderAllorder = JSON.parse(this.DailyOrderAllorder)
  //                       this.DailyOrder = this.DailyOrderAllorder
  //                       this.AAABBB = []
  //                       for(let x =0;x<this.AllOrder.length;x++){
  //                         this.AAABBB.push(
  //                           {Product_Name:this.AllOrder[x].Product_Name,
  //                             TeudaQuantity:this.AllOrder[x].TeudaQuantity,
  //                             TeudaPackQuantity:this.AllOrder[x].TeudaPackQuantity,
  //                             Price:this.AllOrder[x].Price,
  //                             TeudaItemDiscount:this.AllOrder[x].TeudaItemDiscount,
  //                             TeudaTotalRow:this.AllOrder[x].TeudaTotalRow,
  //                             TeudaNum:this.AllOrder[x].TeudaNum,
  //                             Client_Name:this.AllOrder[x].Client_Name,
  //                             TeudaTotalSum:this.AllOrder[x].TeudaTotalSum
  //                           })
  //                       }

  //                       this.DailyOrder.push({Order:this.AAABBB})
  //                       localStorage.setItem('DailyOrder',JSON.stringify(this.DailyOrder))

  //                     }else{
  //                       this.AAABBB = []
  //                       for(let x =0;x<this.AllOrder.length;x++){
  //                         this.AAABBB.push(
  //                           {Product_Name:this.AllOrder[x].Product_Name,
  //                             TeudaQuantity:this.AllOrder[x].TeudaQuantity,
  //                             TeudaPackQuantity:this.AllOrder[x].TeudaPackQuantity,
  //                             Price:this.AllOrder[x].Price,
  //                             TeudaItemDiscount:this.AllOrder[x].TeudaItemDiscount,
  //                             TeudaTotalRow:this.AllOrder[x].TeudaTotalRow,
  //                             TeudaNum:this.AllOrder[x].TeudaNum,
  //                             Client_Name:this.AllOrder[x].Client_Name,
  //                             TeudaTotalSum:this.AllOrder[x].TeudaTotalSum
  //                           })
  //                       }
  //                       this.DailyOrder.push({Order:this.AAABBB})
  //                       localStorage.setItem('DailyOrder',JSON.stringify(this.DailyOrder))

  //                     }


  //                     localStorage.removeItem("AllOrder"+this._ss.OneClientInfo.ClientId+this._ss.DocType+this._ss.OneClientInfo.company)
  //                     if(localStorage.getItem("HearaNewOrder"+this._ss.OneClientInfo.ClientId+this._ss.DocType+this._ss.OneClientInfo.company)!==null){
  //                       localStorage.removeItem("HearaNewOrder"+this._ss.OneClientInfo.ClientId+this._ss.DocType+this._ss.OneClientInfo.company)
  //                    }

  //                    this.BackArrowPop = true
  //                    this.OrderGood = true
  //                    this._ss.OrderInProcess = false
  //                    this.Vorder = true
  //                    this._ss.TeudotDetails = null
  //                    this._ss.Teudot = null
  //                    this._ss.TeudotAll = null
  //                    this.AllOrder = []
  //                    this.TotalSumOAllOrder = 0

  //                     for(let x =0;x<this.AllClients.length;x++){
  //                       if(this._ss.OneClientInfo.ClientId === this.AllClients[x].ClientId){
  //                         this._ss.OneClientInfo.CustDiscount = this.AllClients[x].CustDiscount


  //                       }
  //                     }



  //                   }
  //                 }, 500);


  //               }
  //             )


  //           }, 1500);


  //         },err=>{

  //           this.orderError = true
  //           this.OrderGood = false
  //           this.DrivingTruckPop = false
  //           this.BackArrowPop = true
  //           this._ss.OrderInProcess = false

  //         }
  //       )

  //   }




  // }

  public SendTeuda() {

    if (this._ss.DocType === null || this._ss.DocTypeName === null || this._ss.DocType === undefined || this._ss.DocTypeName === undefined) {

      this.router.navigate(["clients"])
    } else {

      if (this._ss.CustomerInformation.CustChangeCss5 === '1' && this._ss.CustomerInformation.CustNum === '20001' && this._ss.HearaNewOrder2 === "") {

        alert("אנא בחר הערה 2")

      } else {

        if (this._ss.CustNum === '10159') {
          for (let x = 0; x < this.HearaExtra.length; x++) {
            this.HearaNewOrder = this.HearaNewOrder + "-" + this.HearaExtra[x].HearaCommet
          }
        }

        if (this._ss.Heara1 === 1 && this._ss.HearaNewOrder1 === "") {
          alert("חייב להזין הערה 1 ")
        }
        else if (this._ss.Heara2 === 1 && this._ss.HearaNewOrder2 === "") {
          alert("חייב להזין הערה 2 ")
        }
        else if (this._ss.Heara3 === 1 && this._ss.HearaNewOrder3 === "") {
          alert("חייב להזין הערה 3 ")
        }
        else if (this._ss.Heara4 === 1 && this._ss.HearaNewOrder4 === "") {
          alert("חייב להזין הערה 4 ")
        } else {
          this.showHideFourStep = false
          this.SendOrder = false
          this.orderProcess = true
          this.orderSuccess = true

          this._ss.OrderInProcess = true

          // localStorage.setItem("LastOrder"+this._ss.OneClientInfo.ClientId+this._ss.DocType+this._ss.OneClientInfo.company,JSON.stringify(this.AllOrder))

          this.OrderInProgressLine = "מכין נתונים"

          this.interval = setInterval(() => {
            if (this.timeLeft > 0) {
              this.timeLeft--;
            } else {
              this.timeLeft = 30;
            }
          }, 1000)

          this.BackArrowPop = false
          setTimeout(() => {

            if (this.orderError === false && this.OrderGood === false) {
              this.orderError = true
              this.OrderGood = false
              this.DrivingTruckPop = false
              this.BackArrowPop = true
              this._ss.OrderInProcess = false
            }


          }, 45000);

          //--------------------------------------------------->
          for (let x = 0; x < this.AllOrder.length; x++) {


            if (this.AllOrder[x].Duplicate !== "false") {
              this.AllOrder[x].ProductId = this.AllOrder[x].Duplicate
            }

            this.AllOrder[x].TeudaType = this._ss.DocType
            this.AllOrder[x].Client_Id = this._ss.OneClientInfo.ClientId

            //TODO refactor after figuring out why are 3 hours being added to date ??
            this.AllOrder[x].TeudaCreateDate = this.Date
            // this.AllOrder[x].TeudaCreateDate = this.AllOrder[x].TeudaCreateDate ?? this.Date

            // this.AllOrder[x].ProductId =  this.AllOrder[x].ProductIdNoChange
            this.AllOrder[x].TeudaLineNum = x + 1
            this.AllOrder[x].ProductName = this.AllOrder[x].Product_Name
            this.AllOrder[x].TeudaQuantity = this.AllOrder[x].TeudaQuantity
            this.AllOrder[x].TeudaPackQuantity = this.AllOrder[x].TeudaPackQuantity
            this.AllOrder[x].TeudaBonusQuantity = this.AllOrder[x].TeudaBonusQuantity
            this.AllOrder[x].TeudaBonusPackQuantity = 0
            this.AllOrder[x].TeudaPrice = this.AllOrder[x].PermPrice
            this.AllOrder[x].TeudaItemNetPrice = this.AllOrder[x].Price

            this.AllOrder[x].TeudaItemProfit = ((this.AllOrder[x].Price - this.AllOrder[x].CPP) / (this.AllOrder[x].Price)) * 100
            this.AllOrder[x].TeudaItemProfit = Math.min(this.AllOrder[x].TeudaItemProfit, 1000)

            this.AllOrder[x].TeudaItemDiscount = 0
            this.AllOrder[x].TeudaItemRemark = this.AllOrder[x].TeudaItemRemark
            this.AllOrder[x].TeudaRemark = (this.HearaNewOrder || "").replace(/[%,"\/\\<>=]/g, "")
            this.AllOrder[x].TeudaTotalRow = this.AllOrder[x].YehidotPrice + this.AllOrder[x].ArizotPrice
            this.AllOrder[x].TeudaTotalSumBrouto = 0
            this.AllOrder[x].TeudaTotalSumBeforeVat = 0
            this.AllOrder[x].TeudaTotalSumVat = this.TotalSumOAllOrderPlusVat - this.TotalSumOAllOrder
            this.AllOrder[x].TeudaTotalSum = 0
            this.AllOrder[x].TeudaProfit = this.TotalSumOAllOrderProfit
            this.AllOrder[x].TeudaSupplyDate = this.SupplyDateTeuda
            this.AllOrder[x].TeudaVat = this._ss.OneClientInfo.CustVat
            this.AllOrder[x].TeudaDiscount = 0
            this.AllOrder[x].TeudaAgent = this._ss.AgentIdConnected
            this.AllOrder[x].CartId = 0
            this.AllOrder[x].Client_Name = this._ss.OneClientInfo.Client_Name
            this.AllOrder[x].Arizot = this.AllOrder[x].TeudaPackQuantity
            this.AllOrder[x].Amount = this.AllOrder[x].TeudaQuantity
            this.AllOrder[x].User_Name = this._ss.UserNameConnected
            this.AllOrder[x].TeudaStatus = ""
            this.AllOrder[x].PrintStatus = ""
            this.AllOrder[x].EmailStatus = ""
            this.AllOrder[x].CustEmail = ""
            this.AllOrder[x].TeudaNumDupFrom = ""
            this.AllOrder[x].TuedaErpDocNum = ""
            this.AllOrder[x].TeuddaErpErrMessage = ""
            this.AllOrder[x].TeudaRemark1 = (this._ss.HearaNewOrder1 || "").replace(/[%,"\/\\<>=]/g, "")
            this.AllOrder[x].TeudaRemark2 = (this._ss.HearaNewOrder2 || "").replace(/[%,"\/\\<>=]/g, "")
            this.AllOrder[x].TeudaRemark3 = (this._ss.HearaNewOrder3 || "").replace(/[%,"\/\\<>=]/g, "")
            this.AllOrder[x].TeudaRemark4 = (this._ss.HearaNewOrder4 || "").replace(/[%,"\/\\<>=]/g, "")
            this.AllOrder[x].TeudaRemark5 = this.AllOrder[x].TeudaRemark5 || '' // For CopyRemark == 1
            this.AllOrder[x].TeudaDeliveryAddr = this._ss.OneClientInfo.Address
            this.AllOrder[x].TeudaDeliveryCity = this._ss.OneClientInfo.CustCity
            this.AllOrder[x].TeudaRef = ""
            this.AllOrder[x].TeudaCompany = ""
            this.AllOrder[x].TeudaUnitPerPack = this.AllOrder[x].ItemPack
            // this.AllOrder[x].IfChangePriceOrDisc = 0
            this.AllOrder[x].TotalLines = this.AllOrder.length
            this.AllOrder[x].PicName = this.AllOrder[x].ItemPicName
            this.AllOrder[x].Stock = this.AllOrder[x].Stock
            this.AllOrder[x].Longitude = this.long
            this.AllOrder[x].Latitude = this.alt
            this.AllOrder[x].TeudaUnitPerPack = this.AllOrder[x].ItemPack
            this.AllOrder[x].ItemBarcode = this.AllOrder[x].ItemBarcode
            this.AllOrder[x].TeudaTypeName = this._ss.DocTypeName
            this.AllOrder[x].TeudaCompany = this._ss.OneClientInfo.company
            this.AllOrder[x].Tve = this._ss.VersionNumber
            this.AllOrder[x].Sent = "Regular"

            if (this._ss.CustomerInformation.SeeDeliveryOptions === 1) {
              this.AllOrder[x].TeudaDeliveryAddr = this.SupplyAdressTeuda
            }
          }

          for (let x = 0; x < this.AllOrder.length; x++) {

            this.AllOrder[x].TeudaTotalSumBrouto = this.TotalSumOAllOrder
            this.AllOrder[x].TeudaDiscount = this._ss.OneClientInfo.CustDiscount
            let y = 100 - this._ss.OneClientInfo.CustDiscount
            y *= this.TotalSumOAllOrder
            y /= 100
            this.AllOrder[x].TeudaTotalSumBeforeVat = y

            let z = this._ss.OneClientInfo.CustVat / 100
            z *= this.AllOrder[x].TeudaTotalSumBeforeVat
            this.AllOrder[x].TeudaTotalSumVat = z
            this.AllOrder[x].TeudaTotalSum = this.AllOrder[x].TeudaTotalSumBeforeVat + this.AllOrder[x].TeudaTotalSumVat

          }

          for (let x = 0; x < this.AllOrder.length; x++) {

            if (this.AllOrder[x].DuplicateOrder === "true") {
              this.OrderStatusNumberSend = "5"
            }

            if (this.AllOrder[x].Price !== this.AllOrder[x].PermPrice) {
              let y = this.AllOrder[x].PermPrice - this.AllOrder[x].Price
              y /= this.AllOrder[x].PermPrice
              y *= 100
              this.AllOrder[x].TeudaItemDiscount = y > 100 ? 100 : y
              // this.AllOrder[x].IfChangePriceOrDisc = 1
              if (this.OrderStatusNumber === "2") {
                this.OrderStatusNumberSend = "2"
              }

            }

            if (this._ss.DocType === '17') {
              this.OrderStatusNumberSend = "0"
            }

          }

          //remove alt letters
          for (let x = 0; x < this.AllOrder.length; x++) {
            if (this.AllOrder[x].TeudaRemark) this.AllOrder[x].TeudaRemark = this.AllOrder[x].TeudaRemark.replace(/[%,"\/\\<>=]/g, "")
            if (this.AllOrder[x].TeudaItemRemark) this.AllOrder[x].TeudaItemRemark = this.AllOrder[x].TeudaItemRemark.replace(/[%,"\/\\<>=]/g, "")
            if (this.AllOrder[x].Client_Name) this.AllOrder[x].Client_Name = this.AllOrder[x].Client_Name.replace(/[%,"\/\\<>=]/g, "")
            if (this.AllOrder[x].Product_Name) this.AllOrder[x].Product_Name = this.AllOrder[x].Product_Name.replace(/[%,"\/\\<>=]/g, "")
            if (this.AllOrder[x].TeudaDeliveryAddr) this.AllOrder[x].TeudaDeliveryAddr = this.AllOrder[x].TeudaDeliveryAddr.replace(/[%,"\/\\<>=]/g, "")
            if (this.AllOrder[x].TeudaDeliveryCity) this.AllOrder[x].TeudaDeliveryCity = this.AllOrder[x].TeudaDeliveryCity.replace(/[%,"\/\\<>=]/g, "")


          }

          //--------------------------------------------------->

          const isTeudaNumAlreadyExisting = this.AllOrder.filter(ord => ord.TeudaNum)
          //TODO refactor this after V613.2
          let intDate = +new Date();

          this.NewCart = JSON.stringify(intDate)

          this.NewCart = this.NewCart + "000" + this._ss.AgentIdConnected

          this.OrderInProgressLine = "מספר תעודה" + this.NewCart + "אנא המתן"

          if (isTeudaNumAlreadyExisting.length) {

            const { TeudaNum } = isTeudaNumAlreadyExisting[0]

            this.AllOrder = this.AllOrder.map(ord => ({ ...ord, TeudaNum }))

            this.NewCart = TeudaNum

          } else {

            for (let x = 0; x < this.AllOrder.length; x++) {
              this.AllOrder[x].TeudaNum = this.NewCart
            }

          }

          this.teudanumToDisplay = this.NewCart

          console.log(this.AllOrder);

          if (this._ss.CustomerInformation.CustChange2 === '1') {

            this._ss.AllOrderStringExpended({
              DATAString: JSON.stringify(
                this.AllOrder),
              TeudaType: this._ss.DocType,
              TeudaNum: this.NewCart,
              AgentID: this._ss.AgentIdConnected,
              Client_Name: this._ss.OneClientInfo.Client_Name,
              TeudaTotalSum: this.CustDiscountShow,
              TotalLines: this.AllOrder.length,
              TeudaRemark: (this.HearaNewOrder || "").replace(/[%,"\/\\<>=]/g, ""),
              Company: this._ss.OneClientInfo.company,
              Status: this.OrderStatusNumberSend,
              ClientId: this._ss.OneClientInfo.ClientId,
              TeudaDeliveryCity: this._ss.OneClientInfo.CustCity,
              TeudaSupplyDate: this.SupplyDateTeuda
            }).subscribe(
              res => {

                console.log(res);

                localStorage.setItem('res', JSON.stringify(res))

                if (res === 'RequestError' || res === "ConnectionError") {

                  this.orderError = true
                  this.OrderGood = false
                  this.DrivingTruckPop = false
                  this.BackArrowPop = true
                  this._ss.OrderInProcess = false

                } else {

                  if (localStorage.getItem('DailyOrder') !== null) {

                    this.DailyOrderAllorder = localStorage.getItem('DailyOrder')
                    this.DailyOrderAllorder = JSON.parse(this.DailyOrderAllorder)
                    this.DailyOrder = this.DailyOrderAllorder
                    this.AAABBB = []
                    for (let x = 0; x < this.AllOrder.length; x++) {
                      this.AAABBB.push(
                        {
                          Product_Name: this.AllOrder[x].Product_Name,
                          TeudaQuantity: this.AllOrder[x].TeudaQuantity,
                          TeudaPackQuantity: this.AllOrder[x].TeudaPackQuantity,
                          Price: this.AllOrder[x].Price,
                          TeudaItemDiscount: this.AllOrder[x].TeudaItemDiscount,
                          TeudaTotalRow: this.AllOrder[x].TeudaTotalRow,
                          TeudaNum: this.AllOrder[x].TeudaNum,
                          Client_Name: this.AllOrder[x].Client_Name,
                          TeudaTotalSum: this.AllOrder[x].TeudaTotalSum
                        })
                    }

                    this.DailyOrder.push({ Order: this.AAABBB })
                    localStorage.setItem('DailyOrder', JSON.stringify(this.DailyOrder))

                  } else {
                    this.AAABBB = []
                    for (let x = 0; x < this.AllOrder.length; x++) {
                      this.AAABBB.push(
                        {
                          Product_Name: this.AllOrder[x].Product_Name,
                          TeudaQuantity: this.AllOrder[x].TeudaQuantity,
                          TeudaPackQuantity: this.AllOrder[x].TeudaPackQuantity,
                          Price: this.AllOrder[x].Price,
                          TeudaItemDiscount: this.AllOrder[x].TeudaItemDiscount,
                          TeudaTotalRow: this.AllOrder[x].TeudaTotalRow,
                          TeudaNum: this.AllOrder[x].TeudaNum,
                          Client_Name: this.AllOrder[x].Client_Name,
                          TeudaTotalSum: this.AllOrder[x].TeudaTotalSum
                        })
                    }
                    this.DailyOrder.push({ Order: this.AAABBB })
                    localStorage.setItem('DailyOrder', JSON.stringify(this.DailyOrder))

                  }


                  localStorage.removeItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
                  if (localStorage.getItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
                    localStorage.removeItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
                  }
                  if (localStorage.getItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
                    localStorage.removeItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
                  }
                  if (localStorage.getItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
                    localStorage.removeItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
                  }
                  if (localStorage.getItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
                    localStorage.removeItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
                  }
                  if (localStorage.getItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
                    localStorage.removeItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
                  }
                  if (localStorage.getItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
                    localStorage.removeItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
                  }


                  if (this.form.controls['Email'].value.length > 5) {
                    this._ss.Email({
                      Email: this.form.controls['Email'].value,
                      TeudaNum: this.NewCart,
                      Total: this.TotalSumOAllOrder,
                      Teuda: JSON.stringify(this.AllOrder),
                      CompanyName: this._ss.CustomerInformation.CustName
                    }).subscribe(
                      res => {

                      }
                    )
                  }

                  this.BackArrowPop = true
                  this.OrderGood = true
                  this._ss.OrderInProcess = false
                  this.Vorder = true
                  this._ss.TeudotDetails = null
                  this._ss.Teudot = null
                  this._ss.TeudotAll = null
                  this.AllOrder = []
                  this.TotalSumOAllOrder = 0

                  for (let x = 0; x < this.AllClients.length; x++) {
                    if (this._ss.OneClientInfo.ClientId === this.AllClients[x].ClientId) {
                      this._ss.OneClientInfo.CustDiscount = this.AllClients[x].CustDiscount


                    }
                  }

                }

              }, err => {

                console.log(err);

                localStorage.setItem('err', JSON.stringify(err))

                this.orderError = true
                this.OrderGood = false
                this.DrivingTruckPop = false
                this.BackArrowPop = true
                this._ss.OrderInProcess = false

              }
            )

          } else {
            this._ss.AllOrderString({
              DATAString: JSON.stringify(
                this.AllOrder),
              TeudaType: this._ss.DocType,
              TeudaNum: this.NewCart,
              AgentID: this._ss.AgentIdConnected,
              Client_Name: this._ss.OneClientInfo.Client_Name,
              TeudaTotalSum: this.CustDiscountShow,
              TotalLines: this.AllOrder.length,
              TeudaRemark: (this.HearaNewOrder || "").replace(/[%,"\/\\<>=]/g, ""),
              Company: this._ss.OneClientInfo.company,
              Status: this.OrderStatusNumberSend
            }).subscribe(
              res => {

                console.log(res);

                localStorage.setItem('res', JSON.stringify(res))

                if (res === 'RequestError' || res === "ConnectionError") {

                  this.orderError = true
                  this.OrderGood = false
                  this.DrivingTruckPop = false
                  this.BackArrowPop = true
                  this._ss.OrderInProcess = false

                } else {

                  if (localStorage.getItem('DailyOrder') !== null) {

                    this.DailyOrderAllorder = localStorage.getItem('DailyOrder')
                    this.DailyOrderAllorder = JSON.parse(this.DailyOrderAllorder)
                    this.DailyOrder = this.DailyOrderAllorder
                    this.AAABBB = []
                    for (let x = 0; x < this.AllOrder.length; x++) {
                      this.AAABBB.push(
                        {
                          Product_Name: this.AllOrder[x].Product_Name,
                          TeudaQuantity: this.AllOrder[x].TeudaQuantity,
                          TeudaPackQuantity: this.AllOrder[x].TeudaPackQuantity,
                          Price: this.AllOrder[x].Price,
                          TeudaItemDiscount: this.AllOrder[x].TeudaItemDiscount,
                          TeudaTotalRow: this.AllOrder[x].TeudaTotalRow,
                          TeudaNum: this.AllOrder[x].TeudaNum,
                          Client_Name: this.AllOrder[x].Client_Name,
                          TeudaTotalSum: this.AllOrder[x].TeudaTotalSum
                        })
                    }

                    this.DailyOrder.push({ Order: this.AAABBB })
                    localStorage.setItem('DailyOrder', JSON.stringify(this.DailyOrder))

                  } else {
                    this.AAABBB = []
                    for (let x = 0; x < this.AllOrder.length; x++) {
                      this.AAABBB.push(
                        {
                          Product_Name: this.AllOrder[x].Product_Name,
                          TeudaQuantity: this.AllOrder[x].TeudaQuantity,
                          TeudaPackQuantity: this.AllOrder[x].TeudaPackQuantity,
                          Price: this.AllOrder[x].Price,
                          TeudaItemDiscount: this.AllOrder[x].TeudaItemDiscount,
                          TeudaTotalRow: this.AllOrder[x].TeudaTotalRow,
                          TeudaNum: this.AllOrder[x].TeudaNum,
                          Client_Name: this.AllOrder[x].Client_Name,
                          TeudaTotalSum: this.AllOrder[x].TeudaTotalSum
                        })
                    }
                    this.DailyOrder.push({ Order: this.AAABBB })
                    localStorage.setItem('DailyOrder', JSON.stringify(this.DailyOrder))

                  }


                  localStorage.removeItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
                  if (localStorage.getItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
                    localStorage.removeItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
                  }
                  if (localStorage.getItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
                    localStorage.removeItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
                  }
                  if (localStorage.getItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
                    localStorage.removeItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
                  }
                  if (localStorage.getItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
                    localStorage.removeItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
                  }
                  if (localStorage.getItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
                    localStorage.removeItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
                  }
                  if (localStorage.getItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
                    localStorage.removeItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
                  }


                  if (this.form.controls['Email'].value.length > 5) {
                    this._ss.Email({
                      Email: this.form.controls['Email'].value,
                      TeudaNum: this.NewCart,
                      Total: this.TotalSumOAllOrder,
                      Teuda: JSON.stringify(this.AllOrder),
                      CompanyName: this._ss.CustomerInformation.CustName
                    }).subscribe(
                      res => {

                      }
                    )
                  }

                  this.BackArrowPop = true
                  this.OrderGood = true
                  this._ss.OrderInProcess = false
                  this.Vorder = true
                  this._ss.TeudotDetails = null
                  this._ss.Teudot = null
                  this._ss.TeudotAll = null
                  this.AllOrder = []
                  this.TotalSumOAllOrder = 0

                  for (let x = 0; x < this.AllClients.length; x++) {
                    if (this._ss.OneClientInfo.ClientId === this.AllClients[x].ClientId) {
                      this._ss.OneClientInfo.CustDiscount = this.AllClients[x].CustDiscount


                    }
                  }

                }

              }, err => {

                console.log(err);

                localStorage.setItem('err', JSON.stringify(err))

                this.orderError = true
                this.OrderGood = false
                this.DrivingTruckPop = false
                this.BackArrowPop = true
                this._ss.OrderInProcess = false

              }
            )
          }

        }

      }

    }

  }


  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  public dis = 0
  public ChangePriceFunction(Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, BM) {

    this.form.controls['ChangeDiscount'].reset()

    if (Price !== 0) {
      this.dis = 1 - (+this.form.controls['ChangePrice'].value / Price)
      this.dis = this.dis * 100
    } else {
      this.dis = 0
    }

    if (MinPrice > this.form.controls['ChangePrice'].value && BM !== 0 && this.form.controls['ChangePrice'].value !== null && this.form.controls['ChangePrice'].value.length !== 0 && this.form.controls['ChangePrice'].value !== '0' && this.form.controls['ChangePrice'].value !== "" && this.form.controls['ChangePrice'].value !== undefined && this.form.controls['ChangePrice'].value !== "") {

    } else {

      if (this.form.controls['ChangePrice'].value !== null) {
        if (this.form.controls['ChangePrice'].value.length === 0 || this.form.controls['ChangePrice'].value === '0' || this.form.controls['ChangePrice'].value === "" || this.form.controls['ChangePrice'].value === undefined || this.form.controls['ChangePrice'].value === "") {
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 0
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = Price
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = Price

          /////

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PermPrice
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PermPrice

          /////

          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        } else {
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 1
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = this.form.controls['ChangePrice'].value
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = this.dis
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = this.form.controls['ChangePrice'].value


          /////


          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = this.form.controls['ChangePrice'].value

          /////

          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        }
      }

    }

    setTimeout(() => {
      if (this.form.controls['ChangePrice'].value === null) {
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 0
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = 0
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = Price

        /////

        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PermPrice
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PermPrice

        /////

        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
      }

    }, 100);

    setTimeout(() => {

      this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack
      this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price

      this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].YehidotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
      localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
      this.GeneralFunction()

    }, 200);

  }

  //==========================================================================================================================================================>
  public PriceAhoz
  public HelpCantChange

  public ChangeDiscountFunction(Stock, ProductId, Product_Name, PermPrice, ItemPack, ItemBarcode, MinPrice, BM, Price, BS) {
    this.form.controls['ChangePrice'].reset()
    this.PriceAhoz = Price * +this.form.controls['ChangeDiscount'].value
    this.PriceAhoz /= 100
    this.HelpCantChange = Price - this.PriceAhoz

    if (MinPrice > this.HelpCantChange && BM === 1 && this._ss.CheckMinPrice !== 1) {

    } else if (MinPrice > this.HelpCantChange && BM === 3 && this._ss.CheckMinPrice !== 1) {


    } else {

      if (MinPrice > this.HelpCantChange && BM === 2) {

      }

      if (MinPrice > this.HelpCantChange && BM === 4) {

      }

      let data = this.AllOrder.find(ob => ob.ProductId === ProductId);

      if (data === undefined) {

        if (BS === 1 && Stock <= 0) {

          this.StockAlert = true

        }

        if (BS === 3 && Stock <= 0 && this._ss.BlockMlayParam3 === true) {

          this.StockAlert = true

        }

        if (BS === 5 && Stock <= 0) {

          this.StockAlert = true

        }

        if (BS === 2 && Stock <= 0) {

          this.StockAlert = true

        } else if (BS === 4 && Stock <= 0) {

          this.StockAlert = true

        } else {



        }

      } else {

        if (this.form.controls['ChangeDiscount'].value !== null) {
          if (this.form.controls['ChangeDiscount'].value.length === 0 || this.form.controls['ChangeDiscount'].value === '0' || this.form.controls['ChangeDiscount'].value === "" || this.form.controls['ChangeDiscount'].value === undefined || this.form.controls['ChangeDiscount'].value === " ") {
            if (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc === 3) {
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 1
            } else {
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 0
            }
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = Price
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = Price
            localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

          } else {

            if (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc === 1) {
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 3
            } else {
              if (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc === 0) {
                this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 2
              }
            }

            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = Price - this.PriceAhoz
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = this.form.controls['ChangeDiscount'].value
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = Price - this.PriceAhoz
            localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

          }
        }

      }

      setTimeout(() => {
        if (this.form.controls['ChangeDiscount'].value === null || this.form.controls['ChangeDiscount'].value === '0') {
          if (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc === 3) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 1
          } else {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 0
          }
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = 0
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = Price
          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
        }

      }, 100);

      setTimeout(() => {

        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price

        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].YehidotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
        this.GeneralFunction()

      }, 200);

    }


  }

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  public showHideFirstStepFunction() {

    this.form.controls['Arizot'].reset()
    this.form.controls['Yehidot'].reset()

    window.scrollTo(0, 0);
    if (this.showHideFirstStep === false) {
      this.showHideFirstStep = true
      this.showHideSecondStep = false
      this.showHideThreeStep = false
      this.showHideFourStep = false
      this.GeneralFunction()
    } else {
      this.showHideFirstStep = false
    }

  }

  public showHideSecondStepFunction() {
    window.scrollTo(0, 0);
    if (this.showHideSecondStep === false) {
      this.showHideSecondStep = true
      this.showHideFirstStep = false
      this.showHideThreeStep = false
      this.showHideFourStep = false
    } else {
      this.showHideSecondStep = false
    }

  }

  public showHideThreeStepFunction() {
    window.scrollTo(0, 0);
    if (this.showHideThreeStep === false) {

      if (this._ss.HearotHeadForTeuda === null) {
        this._ss.GetHearotForTeuda().subscribe(
          res => {

            console.log(res);

            this._ss.HearotHeadForTeuda = res
            this._ss.HearotHeadForTeuda = this._ss.HearotHeadForTeuda.recordset
            if (this._ss.HearotHeadForTeuda.length === 0) {
              this._ss.HearotHeadForTeuda = null
            }
          }
        )
      }

      this.showHideThreeStep = true
      this.showHideFirstStep = false
      this.showHideSecondStep = false
      this.showHideFourStep = false
    } else {
      this.showHideThreeStep = false
    }

  }

  public showHideFourStepFunction() {
    window.scrollTo(0, 0);
    if (this.showHideFourStep === false) {
      this.showHideFourStep = true
      this.showHideFirstStep = false
      this.showHideSecondStep = false
      this.showHideThreeStep = false
    } else {
      this.showHideFourStep = false
    }

  }

  public showHideFirstStepFunctionNext() {
    window.scrollTo(0, 0);
    this.showHideFirstStep = false
    this.showHideSecondStep = true


  }

  public showHideSecondStepFunctionNext() {
    window.scrollTo(0, 0);
    this.showHideSecondStep = false
    this.showHideThreeStep = true
    if (this._ss.HearotHeadForTeuda === null) {
      this._ss.GetHearotForTeuda().subscribe(
        res => {

          this._ss.HearotHeadForTeuda = res
          this._ss.HearotHeadForTeuda = this._ss.HearotHeadForTeuda.recordset
        }
      )
    }


  }

  public showHideThreeStepFunctionNext() {
    window.scrollTo(0, 0);
    this.showHideThreeStep = false
    this.showHideFourStep = true

  }


  orderSave = false;
  processType = {
    Save: 'save',
    Success: 'success',
    Error: 'error'
  };
  showPopup = false;
  showConfirmPopup = false;
  showRotatePopup = false;

  showHideProcess(type?: string): void {
    this.orderProcess = type ? true : false;
    this.orderSave = false;
    this.orderSuccess = false;
    this.orderError = false;

    switch (type) {
      case this.processType.Save:
        this.orderSave = true;
        break;

      case this.processType.Success:
        this.orderSuccess = true;
        break;

      case this.processType.Error:
        this.orderError = true;
        break;
    }
  }

  showHidePopup(value: boolean): void {
    this.showPopup = value;
  }

  showHideConfirmPopup(value: boolean): void {
    this.showConfirmPopup = value;
  }

  showHideRotatePopup(value: boolean): void {
    this.showRotatePopup = value;
  }

  public SearchClear() {
    this.AllProducts = this.AllOrder
    this.form.reset()

    setTimeout(() => {
      document.getElementById('productsearch').focus()
    }, 50);
  }


  public FormReset() {
    this.form.controls['Yehidot'].reset()
    this.form.controls['Arizot'].reset()
    this.form.controls['ChangePrice'].reset()
    this.form.controls['ChangeDiscount'].reset()

  }


  public AllProducts
  public SearchErrorPop
  public SearchProducts() {

    this.FormReset()

    window.scrollTo(0, 0);

    this.AllProducts = []

    this.SearchErrorPop = false

    if (this.form.controls['ProductSearch'].value === "" || this.form.controls['ProductSearch'].value.length === 0) {
      for (let x = 0; x < this.AllOrder.length; x++) {
        this.AllProducts.push(this.AllProductsSearch[x])
      }

    }
    if (this.form.controls['ProductSearch'].value.length === 1) {
      for (let x = 0; x < this.AllProductsSearch.length; x++) {
        if (this.AllProductsSearch[x].Product_Name.toString().slice(0, 1) === this.form.controls['ProductSearch'].value.toString().slice(0, 1) ||
          this.AllProductsSearch[x].ProductId.toString().slice(0, 1) === this.form.controls['ProductSearch'].value.toString().slice(0, 1)
        ) {
          this.AllProducts.push(this.AllProductsSearch[x])

        }
      }
    }
    if (this.form.controls['ProductSearch'].value.length === 2) {
      for (let x = 0; x < this.AllProductsSearch.length; x++) {
        if (this.AllProductsSearch[x].Product_Name.toString().slice(0, 2) === this.form.controls['ProductSearch'].value.toString().slice(0, 2) ||
          this.AllProductsSearch[x].ProductId.toString().slice(0, 2) === this.form.controls['ProductSearch'].value.toString().slice(0, 2)
        ) {
          this.AllProducts.push(this.AllProductsSearch[x])

        }
      }
    }
    if (this.form.controls['ProductSearch'].value.length > 2) {
      for (let x = 0; x < this.AllProductsSearch.length; x++) {
        for (let z = 0; z < 50; z++) {
          if (this.AllProductsSearch[x].Product_Name.toString().slice(z, this.form.controls['ProductSearch'].value.length + z) === this.form.controls['ProductSearch'].value.toString().slice(0, this.form.controls['ProductSearch'].value.length) ||
            this.AllProductsSearch[x].ProductId.toString().slice(z, this.form.controls['ProductSearch'].value.length + z) === this.form.controls['ProductSearch'].value.toString().slice(0, this.form.controls['ProductSearch'].value.length) ||
            this.AllProductsSearch[x].ItemBarcode.toString().slice(z, this.form.controls['ProductSearch'].value.length + z) === this.form.controls['ProductSearch'].value.toString().slice(0, this.form.controls['ProductSearch'].value.length)
          ) {
            let data = this.AllProducts.find(ob => ob.ProductId === this.AllProductsSearch[x].ProductId);
            if (data === undefined) {
              this.AllProducts.push(this.AllProductsSearch[x])
            }

          }
        }
      }
    }
    if (this.AllProducts.length === 0) {

    }
  }

  //-------------------->

  //!!!!!!!!!!!!!!!!
}
//!!!!!!!!!!!!!!!!
