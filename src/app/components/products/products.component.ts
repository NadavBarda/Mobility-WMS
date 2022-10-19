import { Component, OnInit, ViewChild, OnDestroy, ElementRef } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { compress, decompress } from 'lz-string';
import { Subscription, Observable, fromEvent } from 'rxjs';
import { AllGroupDiscounts } from 'src/app/Interfaces/allgroupdiscounts';


@Component({
  selector: 'app-products',
  templateUrl: './products.component.html',
  styleUrls: ['./products.component.scss']
})
export class ProductsComponent implements OnInit, OnDestroy {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) { }

  public form: FormGroup
  public AllProductsSearch = []
  public AllProducts = []
  public SearchErrorPop
  public Groups
  public NumOfTimesProducts = null
  public DocCreateDateProducts
  public ErpProducts
  public AllOrder = []
  public AllOrderSwitch
  public TotalSumOAllOrder = 0
  public ChoosenSection = "כל המוצרים"
  public SearchProductInAllProducts = false
  public SaveSectionSearch = []
  public SaveSectionSearchOnlySpecPricessOrderByDate = []
  public GroupsSearch
  public online
  public SpecPrice
  public PriceAhoz = 0
  public HelpCantChange = 0
  public HelpPriceArizot = 0
  public showMoreDetails = false;
  public ShowHelpLine = true
  public ExtraInfoClient = false
  public ItemExtraOne = this._ss.ItemExtra
  public ItemExtraOneSearch = this._ss.ItemExtra
  public ProductCard = false
  public AllProductsDoble
  public OneProductPop = false
  public ProductIdForBack
  public CommentsProduct
  public TotalR
  public onepush = true
  public Spec
  public Mode
  public testpop = []
  public ProductCompany
  public NoConnection = false
  public HelpNumOfTimesProducts = []
  public GroupCompany
  public HelpAllOrderMigvan = []
  public Mlayres
  public MlayReg = false
  public LastBoughtOn = false
  public SaveMahlakotShichim = []
  public OnMivza = false
  public showSortPopupSanen = false
  public ItemRxtraSanenArray = []
  public OnlyRespondVAllProducts
  public HasMainGroup
  public HasMahlakotMain = 0
  public SaveMainGroups
  public IsHistFirst
  public long
  public alt
  public Admin
  public ShowProfit
  public windowHeight = 0
  public AddProductTrueOrFalse
  public SeeImages = 0
  public SeeImagesGeneral = 0

  public ShowExtraHearot = 0
  public SeeDateOrNumOfTimes = null
  public ShowMainTeudaIcon = true

  public ShirionProducts

  public dis = 0

  public AllProductsPricess

  public AllProductsInfo

  public AhuzAnahaMerge = 0

  public FilterMigvanFilter

  public FilterMehironim = []

  public IgnorMinPrice

  allGroupDiscounts: AllGroupDiscounts[] = []

  windowVisibilityObservable$: Observable<Event>
  windowVisibilitySubscription$: Subscription = new Subscription()

  @ViewChild(CdkVirtualScrollViewport) virtualScroll: CdkVirtualScrollViewport;
  ngOnInit(): void {

    this.form = this._fb.group({
      ProductSearch: ["", Validators.required],
      SectionSearch: ["", Validators.required],
      Yehidot: ["", Validators.required],
      Arizot: ["", Validators.required],
      ChangePrice: ["", Validators.required],
      ChangeDiscount: ["", Validators.required],
      HearaForProduct: ["", Validators.required],
      Bonus: ["", Validators.required],
      BonusArizot: ["", Validators.required],
      ExtraSearch: ["", Validators.required],
      NewProductAdd: ["", Validators.required],
      NewProductAddKamot: ["", Validators.required],
      NewProductAddArizot: ["", Validators.required],
      NewProductAddPrice: ["", Validators.required],
      NewProductAddHeara: ["", Validators.required],
      SearchOptions: [this.returnSearchOptionInitialSelected(), Validators.required],
      NewProductAddPriceAhuz: ["", Validators.required],
      ItemPackInput: ["", Validators.required],
    }
    );

    if (this._ss.DocType === null || this._ss.DocTypeName === null || this._ss.DocType === undefined || this._ss.DocTypeName === undefined) {

      this.router.navigate(["clients"])
    } else {

      if (localStorage.getItem("Updating") === null) {

        if (this._ss.OneClientInfo === null) {
          this.router.navigate(['clients'])
        } else {

          console.log(this._ss.OneClientInfo)

          if (this._ss.OneClientInfo.BCU === 1) {
            alert("לקוח חסום")
            this.router.navigate(['clients'])
          } else {

            if (this._ss.OneClientInfo.COD + this._ss.OneClientInfo.COC < this._ss.OneClientInfo.CMC || this._ss.OneClientInfo.BCO === 0) {

            } else {

              if (this._ss.OneClientInfo.BCO === 1 && this._ss.NoObligoCheck !== 1) {
                alert("התראה: חריגת אובליגו ")
              }

              if (this._ss.OneClientInfo.BCO === 2 && this._ss.NoObligoCheck !== 1) {
                alert(" חסימה עקב חריגת אובליגו ")
                this.router.navigate(['products'])
              }
            }
            // console.log(performance.now())
            // if (navigator.onLine){
            //   this._ss.getDiscountedItemsOnEntryToProducts().subscribe({
            //     next:(res:any)=>{
            //       // console.log(performance.now())
            //       this.filteredGroupDiscountsOnlyIfPinkOrBlue = res.recordset
            //       console.log('got discounts')
            //     },error:err=>{
            //       console.log(err)
            //     }})
            //   }

            this.windowVisibilityObservable$ = fromEvent(window, 'visibilitychange')
            this.windowVisibilitySubscription$ = this.windowVisibilityObservable$.subscribe(() => {
              if (localStorage.getItem("lastupdate") !== null) {
                const Datetwo = JSON.parse(localStorage.getItem("lastupdate"))
                const date = new Date().toISOString().slice(0, 10)

                if (Datetwo.toString().slice(0, 10) !== date) {
                  this.router.navigate(['home'])
                }
              } else {
                this.router.navigate(['home'])
              }
            })

            if (this._ss.DocType === null) {
              this.router.navigate(['clients'])
            }

            this.online = window.navigator.onLine;
            this.windowWidth = window.innerWidth;
            this.windowHeight = window.innerHeight;
            this._ss.FromProductsToDohot = false

            window.scrollTo(0, 0);

            this.FilterMigvanFilter = this._ss.FilterMigvan

            this._ss.FilterMigvan = []

            for (let x = 0; x < this.FilterMigvanFilter.length; x++) {

              if (this._ss.OneClientInfo.Cm === this.FilterMigvanFilter[x].mig && this._ss.OneClientInfo.company === this.FilterMigvanFilter[x].cm) {
                this._ss.FilterMigvan.push(this.FilterMigvanFilter[x])
              }

            }



            if (this._ss.CustomerInformation.CustSeeImages === '1') {
              this.SeeImages = 1
            }

            if (this._ss.CustomerInformation.CustSeeImageGeneral === '1') {
              this.SeeImagesGeneral = 1
            }

            if (this._ss.CustNum === "10393" || this._ss.CustomerInformation.CustChangeCss2 === '1') {
              this.ShowExtraHearot = 1
            }

            if (this._ss.CustNum === "10259" || this._ss.CustomerInformation.CustBlockParam3 === '1') {
              this._ss.BlockMlayParam3 = false
            }

            if (this._ss.CustNum === "10152.1" || this._ss.CustomerInformation.CustSeeArizot === '1') {
              this._ss.SeeArizot = false
            }

            console.log(this._ss.CustomerInformation);

            const ignoreMinPrice = localStorage.getItem("IgnorMinPrice")

            if (ignoreMinPrice !== null) {
              this.IgnorMinPrice = ignoreMinPrice
              if (this.IgnorMinPrice == 1) {
                this._ss.CheckMinPrice = 1
              }
            }

            this.AddProductTrueOrFalse = localStorage.getItem("AddProduct") ?? this.AddProductTrueOrFalse;

            // if (addProduct !== null) {
            //   this.AddProductTrueOrFalse = addProduct
            // }

            if (this._ss.CustomerInformation.CustNum === '10033') {
              this.AddProductTrueOrFalse = '1'
            }

            this.Admin = localStorage.getItem("Admin") ?? this.Admin

            // if (localStorage.getItem("Admin") !== null) {
            //   this.Admin = localStorage.getItem("Admin")
            // }

            this.ShowProfit = localStorage.getItem("ShowProfit") ?? this.ShowProfit
            // if (localStorage.getItem("ShowProfit") !== null) {
            //   this.ShowProfit = localStorage.getItem("ShowProfit")
            // }

            this.IsHistFirst = localStorage.getItem('IsHistFirst') ?? this.IsHistFirst
            // if (localStorage.getItem('IsHistFirst') !== null) {
            //   this.IsHistFirst = localStorage.getItem('IsHistFirst')
            // }

            if (this._ss.CustomerInformation.CustExtra === '1') {
              this.IsHistFirst = '1'
            }

            this._ss.SeeTotalPrice = localStorage.getItem('SeeTotalPrice') ?? this._ss.SeeTotalPrice

            // if (localStorage.getItem('SeeTotalPrice') !== null) {
            //   this._ss.SeeTotalPrice = localStorage.getItem('SeeTotalPrice')
            // }

            this.productType = localStorage.getItem("view") ?? this.productType
            // if (localStorage.getItem("view") !== null) {
            //   this.productType = localStorage.getItem("view")
            // }

            this.SeeDateOrNumOfTimes = localStorage.getItem("SeeDateOrNumOfTimes") ?? this.SeeDateOrNumOfTimes

            // if (localStorage.getItem("SeeDateOrNumOfTimes") !== null) {
            //   this.SeeDateOrNumOfTimes = localStorage.getItem("SeeDateOrNumOfTimes")
            // }

            const isAnOrder = localStorage.getItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)

            if (isAnOrder !== null) {
              this.AllOrder = this.AllOrderSwitch = JSON.parse(isAnOrder)
            }

            // if (!this._ss.allGroupDiscounts.length){

            //   const fromLS = localStorage.getItem("allGroupDiscounts")

            //   if (fromLS){


            //     this._ss.allGroupDiscounts = this.allGroupDiscounts = JSON.parse(decompress(fromLS))
            //     console.log({groupDiscounts:this.allGroupDiscounts})

            //     this.handleGroupDiscountsClientAndCompanyFilter()

            //   } else {

            //     this._ss.GetGroupDiscounts().subscribe({
            //       next:res=>{

            //         if (typeof res == 'string' || !res.recordset.length ){

            //           console.log({res,msg:"getgroupdiscounts failed"})

            //         } else {

            //           this._ss.allGroupDiscounts = this.allGroupDiscounts = res.recordset
            //           localStorage.setItem("allGroupDiscounts", compress(JSON.stringify(this.allGroupDiscounts)))

            //           this.handleGroupDiscountsClientAndCompanyFilter()
            //         }
            //         }, error:err=>{

            //           console.log({msg:"groupdiscounts error",err})

            //         }})
            //   }

            // } else {
            //   this.allGroupDiscounts = this._ss.allGroupDiscounts
            //   this.handleGroupDiscountsClientAndCompanyFilter()
            // }

            if (localStorage.getItem('HasMainGroup') !== null) {
              this.HasMainGroup = localStorage.getItem('HasMainGroup')
              if (this.HasMainGroup === "1") {

                this.HasMahlakotMain = 1

                if (this._ss.SaveMainGroups === null) {

                  if (localStorage.getItem('SaveMainGroups') !== null) {
                    this._ss.SaveMainGroups = localStorage.getItem('SaveMainGroups')
                    this._ss.SaveMainGroups = JSON.parse(this._ss.SaveMainGroups)
                    this.GroupsSearch = this._ss.SaveMainGroups
                    this.Groups = this._ss.SaveMainGroups
                  } else {

                    this._ss.GetMainGroups().subscribe(
                      res => {

                        this.Groups = res
                        this.Groups = this.Groups.recordset
                        for (let x = 0; x < this.Groups.length; x++) {
                          this.Groups[x].GroupName = this.Groups[x].mgn
                          this.Groups[x].GroupId = this.Groups[x].mg
                        }

                        this.GroupsSearch = this.Groups
                        this._ss.SaveMainGroups = this.Groups

                        localStorage.setItem('SaveMainGroups', JSON.stringify(this._ss.SaveMainGroups))

                        //
                        this._ss.SecondGroupSecond().subscribe(
                          res => {

                            this._ss.AllSavedMahlakot = res
                            this._ss.AllSavedMahlakot = this._ss.AllSavedMahlakot.recordset
                            localStorage.setItem('AllSavedMahlakot', JSON.stringify(this._ss.AllSavedMahlakot))

                          }
                        )
                        //

                      }

                    )

                  }

                } else {

                  this.Groups = this._ss.SaveMainGroups
                  this.GroupsSearch = this._ss.SaveMainGroups

                }

              } else {

                this.GroupCompany = localStorage.getItem('GroupName')
                this.GroupCompany = JSON.parse(this.GroupCompany)

                this.GroupsSearch = this.Groups = this.GroupCompany.filter(gc => gc.company === this._ss.OneClientInfo.company)


                // this.Groups = []
                // for (let x = 0; x < this.GroupCompany.length; x++) {
                //   if (this.GroupCompany[x].company === this._ss.OneClientInfo.company) {
                //     this.Groups.push(this.GroupCompany[x])
                //   }
                // }

                // this.GroupsSearch = this.Groups

              }
            } else {

              this.GroupCompany = localStorage.getItem('GroupName')
              this.GroupCompany = JSON.parse(this.GroupCompany)

              this.GroupsSearch = this.Groups = this.GroupCompany.filter(gc => gc.company === this._ss.OneClientInfo.company)

              // this.Groups = []
              // for (let x = 0; x < this.GroupCompany.length; x++) {
              //   if (this.GroupCompany[x].company === this._ss.OneClientInfo.company) {
              //     this.Groups.push(this.GroupCompany[x])
              //   }
              // }

              // this.GroupsSearch = this.Groups

            }

            this.Mode = this.online

            // if (this.online === true) {
            //   this.Mode = true
            // }

            // if (this.online === false) {
            //   this.Mode = false
            // }

            if (localStorage.getItem("work") !== null) {

              this.Mode = false
              this.online = false

            }

            if (this._ss.SpecPriceSs !== null) {

              this.AllProductsSearch = this._ss.SpecPriceSs

              this.AllProducts = this._ss.BackToProductsFromTeuda

              for (const product of this.AllProducts) {
                product.TeudaTotalRow =
                  product.TeudaQuantity =
                  product.TeudaPackQuantity =
                  product.TeudaBonusQuantity = 0
                product.ChangePrice = product.Price
                product.ChangeDiscount = product.discount
                product.NetPrice = product.NetPrice // TODO Figure out what the fuck is the point of this line

              }

              this.onepush = true
              this.ExtraInfoClient = false
              setTimeout(() => {
                this.FilterProductName()
                this.GeneralFunction()
              }, 200);

            } else {

              console.log({ _ssProductCompany: this._ss.ProductCompany })

              this.AllProductsSearch = []
              for (let x = 0; x < this._ss.ProductCompany.length; x++) {
                if (this._ss.ProductCompany[x].company === this._ss.OneClientInfo.company) {
                  this._ss.ProductCompany[x].NumOfTimes = 0
                  this._ss.ProductCompany[x].DocNetPrice = 0
                  this._ss.ProductCompany[x].DocPrice = 0
                  this._ss.ProductCompany[x].DocDiscount = 0
                  this._ss.ProductCompany[x].docquantity = 0
                  let str = this._ss.ProductCompany[x].Product_Name
                  let strid = this._ss.ProductCompany[x].ProductId
                  this._ss.ProductCompany[x].Product_Name = str.toString().toLowerCase()
                  this._ss.ProductCompany[x].ProductId = strid.toString().toLowerCase()
                  this._ss.ProductCompany[x].present = { icon: true, showContent: false }
                  this._ss.ProductCompany[x].TeudaQuantity = 0
                  this._ss.ProductCompany[x].TeudaPackQuantity = 0
                  this._ss.ProductCompany[x].TeudaBonusQuantity = 0
                  this._ss.ProductCompany[x].ChangePrice = this._ss.ProductCompany[x].NetPrice
                  this._ss.ProductCompany[x].ChangeDiscount = this._ss.ProductCompany[x].discount
                  this._ss.ProductCompany[x].TeudaTotalRow = 0
                  this._ss.ProductCompany[x].Heara = 'הוסף הערה...'
                  this._ss.ProductCompany[x].ShowPrice = this._ss.ProductCompany[x].Price
                  this.AllProductsSearch.push(this._ss.ProductCompany[x])

                }
              }

              ///////////////////////////////////////////////////////////
              ///////////////////////////////////////////////////////////

              if (this._ss.CustomerInformation.CustChange8 == '1' && !this._ss.allGroupDiscounts.length) {
                const response = confirm('חלה תקלה בעת חישוב הנחות קבוצתיות, האם לנסות שוב?')

                if (response) {
                  this._ss.GetGroupDiscounts().subscribe({
                    next: res => {

                      if (typeof res == 'string' || !res.recordset.length) {

                        console.log({ res, msg: "getgroupdiscounts failed" })
                        alert('לא ניתן לקבל הנחות קבוצתיות בגלל שגיאת שרת')

                      } else {

                        this._ss.allGroupDiscounts = this.allGroupDiscounts = res.recordset
                        localStorage.setItem("allGroupDiscounts", compress(JSON.stringify(this.allGroupDiscounts)))

                        document.location.reload()
                      }
                    }, error: err => {

                      console.log({ msg: "groupdiscounts error", err })

                      alert('לא ניתן לקבל הנחות קבוצתיות')

                    }
                  })
                }
              }

              this.handleGroupDiscountsClientAndCompanyFilter()

              let relevantProductIDGR = []

              if (this.allGroupDiscounts.length) {

                relevantProductIDGR = [
                  ...new Set([
                    ...this.AllProductsSearch.map((prd) => (prd.IDGR)),
                    ...this.allGroupDiscounts.map((grp) => (grp.gr))
                  ])
                ]

              }
              const relevantDiscounts = this.allGroupDiscounts.filter(grp => relevantProductIDGR.includes(grp.gr))


              const relevantPriceLists = [...new Set(relevantDiscounts.map(grp => grp.pl))]

              console.log({ relevantPriceLists })

              for (let x = 0; x < this._ss.Mehironim.length; x++) {

                const shouldGetPriceListAndDiscountFromGroupDiscounts = relevantPriceLists.includes(this._ss.Mehironim[x].pl)

                if (shouldGetPriceListAndDiscountFromGroupDiscounts) {

                  this._ss.Mehironim[x].it = this._ss.Mehironim[x].it.toLowerCase()
                  this.FilterMehironim.push({ ...this._ss.Mehironim[x], groupDiscount: relevantDiscounts })

                  continue;
                }

                if (this._ss.OneClientInfo.CPL === this._ss.Mehironim[x].pl && this._ss.OneClientInfo.company === this._ss.Mehironim[x].cm) {
                  this._ss.Mehironim[x].it = this._ss.Mehironim[x].it.toLowerCase()
                  this.FilterMehironim.push(this._ss.Mehironim[x])
                }
              }

              console.log({ FilterMehironim: this.FilterMehironim })

              console.log({ AllProductsSearch: this.AllProductsSearch })

              for (const mehiron of this.FilterMehironim) {

                const product = this.AllProductsSearch.find(ob => ob.ProductId === mehiron.it);

                if (product) {

                  //select distinct products.productid,isnull(V_AllProducts2Comp.price,v_prices.prc) itm ,
                  //isnull(V_AllProducts2Comp.discount,isnull(V_CustGroupDiscount.dsc,v_prices.dsc)) as dsc from products

                  //left outer join V_AllProducts2Comp on products.productid = V_AllProducts2Comp.productid
                  //and V_AllProducts2Comp.agentid = 98 and clientid = '13' and V_AllProducts2Comp.company = 1

                  //left outer join [dbo].[V_CustGroupDiscount] on products.ItemDiscountGroupID = V_CustGroupDiscount.gr
                  //and V_CustGroupDiscount.ag = 98 and clientid = '13' and V_CustGroupDiscount.cm = 1

                  //inner join v_prices on products.productid = v_prices.it
                  //and v_prices.pl = isnull(V_CustGroupDiscount.pl,CPL) and v_prices.ag = 98  and v_prices.cm = 1


                  product.ShowPrice = mehiron.prc
                  product.Price = mehiron.prc
                  product.NetPrice = product.Price
                  //TODO find out of this is ok
                  // product.NetPrice = product.Price * ((100 - mehiron.dsc) / 100)
                  product.MinPrice = mehiron.mn
                  product.discount = mehiron.dsc
                  product.CPP = mehiron.prof

                  if (mehiron.groupDiscount) {
                    const isSameIDGRGroupDiscount = mehiron.groupDiscount.find(group => group.gr == product.IDGR)
                    if (isSameIDGRGroupDiscount) {
                      product.discount = isSameIDGRGroupDiscount.dsc
                      product.NetPrice = product.Price * ((100 - isSameIDGRGroupDiscount.dsc) / 100)
                    }
                  }
                }
              }


              ///////////////////////////////////////////////////////////
              ///////////////////////////////////////////////////////////

              // if(this._ss.CustomerInformation.CustNum === '100431' || this._ss.CustomerInformation.CustNum === '521' || this._ss.CustomerInformation.CustNum === '10043' || this._ss.CustomerInformation.CustNum === '52' || this._ss.CustomerInformation.CustNum === '10193' ){

              //   for(let x =0;x<this._ss.Mehironim.length;x++){

              //     if(this._ss.OneClientInfo.CPL === this._ss.Mehironim[x].pl && this._ss.OneClientInfo.company === this._ss.Mehironim[x].cm && this.testpop[0].ProductId === this._ss.Mehironim[x].it.toLowerCase() ){
              //       this.AllProductsSearch[this.AllProductsSearch.indexOf(this.AllProductsSearch.find(ob =>ob.ProductId === this._ss.Mehironim[x].it))].ShowPrice = this._ss.Mehironim[x].prc
              //       this.AllProductsSearch[this.AllProductsSearch.indexOf(this.AllProductsSearch.find(ob =>ob.ProductId === this._ss.Mehironim[x].it))].Price = this._ss.Mehironim[x].prc
              //       this.AllProductsSearch[this.AllProductsSearch.indexOf(this.AllProductsSearch.find(ob =>ob.ProductId === this._ss.Mehironim[x].it))].NetPrice = this._ss.Mehironim[x].prc
              //       this.AllProductsSearch[this.AllProductsSearch.indexOf(this.AllProductsSearch.find(ob =>ob.ProductId === this._ss.Mehironim[x].it))].MinPrice = this._ss.Mehironim[x].mn
              //       this.AllProductsSearch[this.AllProductsSearch.indexOf(this.AllProductsSearch.find(ob =>ob.ProductId === this._ss.Mehironim[x].it))].discount = this._ss.Mehironim[x].dsc
              //       this.AllProductsSearch[this.AllProductsSearch.indexOf(this.AllProductsSearch.find(ob =>ob.ProductId === this._ss.Mehironim[x].it))].CPP = this._ss.Mehironim[x].prof

              //       this.testpop[0].ShowPrice = this._ss.Mehironim[x].prc
              //       this.testpop[0].Price = this._ss.Mehironim[x].prc
              //       this.testpop[0].NetPrice = this._ss.Mehironim[x].prc
              //       this.testpop[0].MinPrice = this._ss.Mehironim[x].mn
              //       this.testpop[0].discount = this._ss.Mehironim[x].dsc
              //       this.testpop[0].CPP = this._ss.Mehironim[x].prof

              //     }
              //   }

              // }


              ///////////////////////////////////////////////////////////
              ///////////////////////////////////////////////////////////
              // console.log(window && window?.navigator && window.navigator['connection'] && window.navigator['connection']['downlink'] ? window.navigator['connection']['downlink'] : 'no downlink or connection variables');

              if (this.online === true && this._ss.CustomerInformation?.SkipRequest != 1) {

                if (this._ss.DocType === 88) {
                  this.ExtraInfoClient = true
                  this._ss.GetAllPricesShirion().subscribe({
                    next: (res: any) => {
                      console.log(res.recordset);

                      this.AllProductsSearch = this._ss.SpecPriceSs = res.recordset
                      for (let z = 0; z < this.AllProductsSearch.length; z++) {
                        this.AllProductsSearch[z].present = { icon: true, showContent: false }
                        let str = this.AllProductsSearch[z].Product_Name
                        let strid = this.AllProductsSearch[z].ProductId
                        this.AllProductsSearch[z].Product_Name = str.toString().toLowerCase()
                        this.AllProductsSearch[z].ProductId = strid.toString().toLowerCase()
                        this.AllProductsSearch[z].TeudaQuantity = 0
                        this.AllProductsSearch[z].TeudaPackQuantity = 0
                        this.AllProductsSearch[z].TeudaBonusQuantity = 0
                        this.AllProductsSearch[z].ChangePrice = this.AllProductsSearch[z].NetPrice
                        this.AllProductsSearch[z].ChangeDiscount = this.AllProductsSearch[z].discount
                        this.AllProductsSearch[z].TeudaTotalRow = 0
                        this.AllProductsSearch[z].ShowPrice = this.AllProductsSearch[z].Price
                        this.AllProductsSearch[z].Heara = 'הוסף הערה...'
                      }

                      if (this._ss.OneClientInfo.HM === 1 && this.online === true) {
                        this.OnMivza = true
                        this._ss.Mivza().subscribe({
                          next: res => {
                            this.OnMivza = false

                            this._ss.MivzaA = res
                            this._ss.MivzaA = this._ss.MivzaA.recordset
                            for (let z = 0; z < this._ss.MivzaA.length; z++) {
                              let str = this._ss.MivzaA[z].ItemCode
                              this._ss.MivzaA[z].ItemCode = str.toString().toLowerCase()
                            }
                          }, error: err => {
                            this.OnMivza = false

                            alert("בעיה בקבלת מבצעים למוצרים");

                          }
                        }
                        )

                      }

                      this.AllProducts = this.AllProductsSearch

                      if (this.HasMahlakotMain !== 1) {

                        this.Groups = []
                        for (let x = 0; x < this.GroupsSearch.length; x++) {
                          let data = this.AllProductsSearch.find(ob => ob.IGC === this.GroupsSearch[x].GroupId);
                          if (data !== undefined) {
                            this.Groups.push(this.GroupsSearch[x])
                          }
                        }

                        this.GroupsSearch = this.Groups
                      }

                      this.onepush = true
                      this.ExtraInfoClient = false

                      for (let x = 0; x < this.AllProducts.length; x++) {
                        this.AllProducts[x].TeudaTotalRow =
                          this.AllProducts[x].TeudaQuantity =
                          this.AllProducts[x].TeudaPackQuantity =
                          this.AllProducts[x].TeudaBonusQuantity = 0
                        this.AllProducts[x].ChangePrice = this.AllProducts[x].Price
                        this.AllProducts[x].ChangeDiscount = this.AllProducts[x].discount
                        this.AllProducts[x].NetPrice = this.AllProducts[x].NetPrice
                      }
                      setTimeout(() => {
                        this.FilterProductName()
                        this.GeneralFunction()
                      }, 200);

                    }, error: err => {
                      const shirionProducts = localStorage.getItem('ShirionProducts')
                      if (shirionProducts !== null) {

                        this._ss.SpecPriceSs = []

                        this.ShirionProducts = decompress(shirionProducts)
                        this.ShirionProducts = JSON.parse(this.ShirionProducts)

                        for (let x = 0; x < this.ShirionProducts.length; x++) {

                          if (this.ShirionProducts[x].ClientId === this._ss.OneClientInfo.ClientId && this.ShirionProducts[x].company === this._ss.OneClientInfo.company) {
                            this._ss.SpecPriceSs.push(this.ShirionProducts[x])
                          }

                        }

                        this.AllProductsSearch = this._ss.SpecPriceSs
                        for (let z = 0; z < this.AllProductsSearch.length; z++) {
                          this.AllProductsSearch[z].present = { icon: true, showContent: false }
                          // this.AllProductsSearch[z].ProductIdNoChange = this.AllProductsSearch[z].ProductId
                          let str = this.AllProductsSearch[z].Product_Name
                          let strid = this.AllProductsSearch[z].ProductId
                          this.AllProductsSearch[z].Product_Name = str.toString().toLowerCase()
                          this.AllProductsSearch[z].ProductId = strid.toString().toLowerCase()
                          this.AllProductsSearch[z].TeudaQuantity = 0
                          this.AllProductsSearch[z].TeudaPackQuantity = 0
                          this.AllProductsSearch[z].TeudaBonusQuantity = 0
                          this.AllProductsSearch[z].ChangePrice = this.AllProductsSearch[z].NetPrice
                          this.AllProductsSearch[z].ChangeDiscount = this.AllProductsSearch[z].discount
                          this.AllProductsSearch[z].TeudaTotalRow = 0
                          this.AllProductsSearch[z].ShowPrice = this.AllProductsSearch[z].Price

                        }

                        this.AllProducts = this.AllProductsSearch

                        if (this.HasMahlakotMain !== 1) {

                          this.Groups = []
                          for (let x = 0; x < this.GroupsSearch.length; x++) {
                            let data = this.AllProductsSearch.find(ob => ob.IGC === this.GroupsSearch[x].GroupId);
                            if (data !== undefined) {
                              this.Groups.push(this.GroupsSearch[x])
                            }
                          }

                          this.GroupsSearch = this.Groups
                        }

                        this.onepush = true
                        this.ExtraInfoClient = false

                        for (let x = 0; x < this.AllProducts.length; x++) {
                          this.AllProducts[x].TeudaTotalRow = 0
                          this.AllProducts[x].TeudaQuantity = 0
                          this.AllProducts[x].TeudaPackQuantity = 0
                          this.AllProducts[x].TeudaBonusQuantity = 0
                          this.AllProducts[x].ChangePrice = this.AllProducts[x].Price
                          this.AllProducts[x].ChangeDiscount = this.AllProducts[x].discount
                          this.AllProducts[x].NetPrice = this.AllProducts[x].NetPrice
                        }
                        setTimeout(() => {
                          this.FilterProductName()
                          this.GeneralFunction()
                        }, 200);

                      } else {
                        alert("תקלה בקבלת שריון ");
                        this.router.navigate(['clients'])

                      }
                    }
                  })

                } else {
                  this.ExtraInfoClient = true
                  // console.log(window && window?.navigator && window.navigator['connection'] && window.navigator['connection']['downlink'] ? window.navigator['connection']['downlink'] : 'no downlink or connection variables');

                  this._ss.GetAllPrices().subscribe({
                    next: (res: any) => {

                      console.log(res)

                      this.Mode = true

                      // this._ss.SpecPriceSs = res
                      this._ss.SpecPriceSs = res.recordset

                      if (this._ss.SpecPriceSs.length !== 0) {

                        if (this._ss.SpecPriceSs[0].ClientId !== this._ss.OneClientInfo.ClientId) {

                          alert("ארעה שגיאה ,הנך מועבר לדף לקוחות , אנא נסה שנית")
                          this.router.navigate(['clients'])
                        }

                      }

                      // this.AllProductsSearch = res
                      // this.AllProductsSearch = this.AllProductsSearch.recordset
                      for (let z = 0; z < this._ss.SpecPriceSs.length; z++) {
                        this._ss.SpecPriceSs[z].present = { icon: true, showContent: false }
                        let str = this._ss.SpecPriceSs[z].Product_Name
                        let strid = this._ss.SpecPriceSs[z].ProductId
                        this._ss.SpecPriceSs[z].Product_Name = str.toString().toLowerCase()
                        this._ss.SpecPriceSs[z].ProductId = strid.toString().toLowerCase()
                        this._ss.SpecPriceSs[z].TeudaQuantity = 0
                        this._ss.SpecPriceSs[z].TeudaPackQuantity = 0
                        this._ss.SpecPriceSs[z].TeudaBonusQuantity = 0
                        this._ss.SpecPriceSs[z].ChangePrice = this._ss.SpecPriceSs[z].NetPrice
                        this._ss.SpecPriceSs[z].ChangeDiscount = this._ss.SpecPriceSs[z].discount
                        this._ss.SpecPriceSs[z].TeudaTotalRow = 0
                        this._ss.SpecPriceSs[z].Heara = 'הוסף הערה...'
                        this._ss.SpecPriceSs[z].ShowPrice = this._ss.SpecPriceSs[z].Price
                      }

                      this.SaveSectionSearchOnlySpecPricessOrderByDate = this._ss.SpecPriceSs

                      console.log({ _ssSpecPriceSs: this._ss.SpecPriceSs, AllProductsSearch: this.AllProductsSearch })


                      //TODO refactor this
                      for (let x = 0; x < this._ss.SpecPriceSs.length; x++) {
                        for (let y = 0; y < this.AllProductsSearch.length; y++) {
                          if (this._ss.SpecPriceSs[x].ProductId === this.AllProductsSearch[y].ProductId) {
                            this.AllProductsSearch[y] = this._ss.SpecPriceSs[x]

                          }

                        }
                      }

                      if (this.AllOrder.length > 0) {
                        for (let x = 0; x < this.AllOrder.length; x++) {
                          for (let y = 0; y < this._ss.SpecPriceSs.length; y++) {
                            if (this.AllOrder[x].ProductId === this._ss.SpecPriceSs[y].ProductId && this.AllOrder[x].Price === this.AllOrder[x].PermPrice) {
                              this.AllOrder[x].Price = this._ss.SpecPriceSs[y].NetPrice
                              this.AllOrder[x].ChangeDiscount = this._ss.SpecPriceSs[y].discount
                            }
                          }

                        }
                      }

                      if (this._ss.OneClientInfo.Cm !== "0") {

                        for (let m = 0; m < this._ss.FilterMigvan.length; m++) {

                          let data = this._ss.SpecPriceSs.find(ob => ob.ProductId === this._ss.FilterMigvan[m].it);
                          let data2 = this.AllProductsSearch.find(ob => ob.ProductId === this._ss.FilterMigvan[m].it);

                          if (data === undefined && data2 !== undefined) {

                            this._ss.SpecPriceSs.push(data2)
                          }

                        }

                        this.AllProductsSearch = this._ss.SpecPriceSs
                        this.OnlyRespondVAllProducts = this._ss.SpecPriceSs

                        if (this.AllOrder.length > 0) {
                          for (let x = 0; x < this.AllOrder.length; x++) {
                            let data = this._ss.SpecPriceSs.find(ob => ob.ProductId === this.AllOrder[x].ProductId);
                            if (data === undefined) {
                            } else {
                              this.HelpAllOrderMigvan.push(this.AllOrder[x])
                            }
                          }

                          this.AllOrder = this.HelpAllOrderMigvan

                        }

                        if (this.HasMahlakotMain !== 1) {

                          this.Groups = []
                          for (let x = 0; x < this.GroupsSearch.length; x++) {
                            let data = this.AllProductsSearch.find(ob => ob.IGC === this.GroupsSearch[x].GroupId);
                            if (data !== undefined) {
                              this.Groups.push(this.GroupsSearch[x])
                            }
                          }

                          this.GroupsSearch = this.Groups
                        }

                      } else {

                        //--בדיקה לפתיחת מחיר לפי תעודה
                        if (this._ss.DocTypeShrion === 2) {
                          for (let x = 0; x < this.AllProductsSearch.length; x++) {
                            this.AllProductsSearch[x].BP = 0
                            this.AllProductsSearch[x].BD = 0
                          }
                        }
                        //--בדיקה לפתיחת מחיר לפי תעודה

                        this._ss.SpecPriceSs = this.AllProductsSearch
                        this.OnlyRespondVAllProducts = this.AllProductsSearch

                      }
                      //--טבלת מבצע
                      if (this._ss.OneClientInfo.HM === 1 && this.online === true) {
                        this.OnMivza = true
                        this._ss.Mivza().subscribe({
                          next: res => {
                            this.OnMivza = false

                            this.ExtraInfoClient = false

                            if (this._ss.CustomerInformation.CustExtra1 === '1') {
                              this.RefreshMlay()
                            }

                            this._ss.MivzaA = res
                            this._ss.MivzaA = this._ss.MivzaA.recordset
                            for (let z = 0; z < this._ss.MivzaA.length; z++) {
                              let str = this._ss.MivzaA[z].ItemCode
                              this._ss.MivzaA[z].ItemCode = str.toString().toLowerCase()
                            }

                            if (this._ss.MivzaA.length === 0 && this.OnlyRespondVAllProducts.length !== 0) {

                              for (let x = 0; x < this.OnlyRespondVAllProducts.length; x++) {

                                if (this.OnlyRespondVAllProducts[x].discount !== 0) {

                                  this._ss.MivzaA.push({
                                    ItemCode: this.OnlyRespondVAllProducts[x].ProductId,
                                    FromQty: 1,
                                    ToQty: 9999,
                                    PriceGet: this.OnlyRespondVAllProducts[x].Price,
                                    NetPriceGet: this.OnlyRespondVAllProducts[x].NetPrice,
                                    DiscountGet: this.OnlyRespondVAllProducts[x].discount,
                                    BonusGet: 0,
                                    Level: 1,
                                    company: this._ss.OneClientInfo.company
                                  })

                                }

                              }

                            }

                          }, error: err => {
                            this.OnMivza = false
                            this.ExtraInfoClient = false

                            alert("תקלה בקבלת מבצעים למוצרים");

                          }
                        }
                        )

                      } else {

                        this.ExtraInfoClient = false

                        if (this._ss.CustomerInformation.CustExtra1 === '1') {
                          this.RefreshMlay()
                        }

                        if (this.OnlyRespondVAllProducts.length !== 0) {

                          this._ss.MivzaA = []

                          for (let x = 0; x < this.OnlyRespondVAllProducts.length; x++) {

                            if (this.OnlyRespondVAllProducts[x].discount !== 0) {

                              this._ss.MivzaA.push({
                                ItemCode: this.OnlyRespondVAllProducts[x].ProductId,
                                FromQty: 1,
                                ToQty: 9999,
                                PriceGet: this.OnlyRespondVAllProducts[x].Price,
                                NetPriceGet: this.OnlyRespondVAllProducts[x].NetPrice,
                                DiscountGet: this.OnlyRespondVAllProducts[x].discount,
                                BonusGet: 0,
                                Level: 1,
                                company: this._ss.OneClientInfo.company
                              })

                            }

                          }

                        }
                      }
                      //--טבלת מבצע

                      //--נקנו לאחרונה

                      if (this.IsHistFirst === '1') {
                        for (let x = 0; x < this.AllProductsSearch.length; x++) {
                          if (this._ss.DocType === 74) {
                            this.AllProductsSearch[x].qt = 0
                          }
                          if (this.AllProductsSearch[x].NumOfTimes > 0) {
                            this.SaveSectionSearch.push(this.AllProductsSearch[x])
                          }
                        }
                        if (this.SaveSectionSearch.length !== 0) {

                          if (this.SeeDateOrNumOfTimes === 'true') {

                            this.SaveSectionSearch = this.SaveSectionSearchOnlySpecPricessOrderByDate

                          } else {

                            this.SaveSectionSearch.sort(function (a, b) {
                              return b.NumOfTimes - a.NumOfTimes;
                            });

                          }

                          this.SearchProductInAllProducts = true
                          this.ChoosenSection = "נקנו לאחרונה"
                          this.LastBoughtOn = true

                          this.AllProducts = this.SaveSectionSearch

                          if (this.HasMainGroup !== "1") {
                            this.Groups = []
                            for (let x = 0; x < this.GroupsSearch.length; x++) {
                              let data = this.SaveSectionSearch.find(ob => ob.IGC === this.GroupsSearch[x].GroupId);
                              if (data !== undefined) {
                                this.Groups.push(this.GroupsSearch[x])
                              }
                            }

                          }

                        } else {

                          this.AllProducts = this.AllProductsSearch

                          if (this.HasMahlakotMain !== 1) {

                            this.Groups = []
                            for (let x = 0; x < this.GroupsSearch.length; x++) {
                              let data = this.AllProductsSearch.find(ob => ob.IGC === this.GroupsSearch[x].GroupId);
                              if (data !== undefined) {
                                this.Groups.push(this.GroupsSearch[x])
                              }
                            }

                            this.GroupsSearch = this.Groups
                          }
                        }
                      } else {
                        for (let x = 0; x < this.AllProductsSearch.length; x++) {
                          if (this._ss.DocType === 74) {
                            this.AllProductsSearch[x].qt = 0
                          }
                          this.AllProducts = this.AllProductsSearch
                        }

                        if (this.HasMahlakotMain !== 1) {

                          this.Groups = []
                          for (let x = 0; x < this.GroupsSearch.length; x++) {
                            let data = this.AllProductsSearch.find(ob => ob.IGC === this.GroupsSearch[x].GroupId);
                            if (data !== undefined) {
                              this.Groups.push(this.GroupsSearch[x])
                            }
                          }

                          this.GroupsSearch = this.Groups
                        }
                      }

                      //--נקנו לאחרונה

                      this.onepush = true
                      this.ExtraInfoClient = false

                      for (let x = 0; x < this.AllProducts.length; x++) {
                        this.AllProducts[x].TeudaTotalRow = 0
                        this.AllProducts[x].TeudaQuantity = 0
                        this.AllProducts[x].TeudaPackQuantity = 0
                        this.AllProducts[x].TeudaBonusQuantity = 0
                        this.AllProducts[x].ChangePrice = this.AllProducts[x].Price
                        this.AllProducts[x].ChangeDiscount = this.AllProducts[x].discount
                        this.AllProducts[x].NetPrice = this.AllProducts[x].NetPrice
                      }
                      setTimeout(() => {
                        this.FilterProductName()
                        this.GeneralFunction()
                      }, 200);

                    }, error: err => {



                      this.Mode = false
                      /////////
                      if (this._ss.AllProductsInfo !== null && this._ss.AllProductsPricess !== null) {

                        this._ss.SpecPriceSs = []

                        // for (const price of this._ss.AllProductsPricess) {
                        //   price.it = price.toString().toLowerCase()
                        // }


                        // * Moved loop content to filter
                        const relevantPrices = this._ss.AllProductsPricess.filter(prdprice => {
                          prdprice.it = prdprice.it.toString().toLowerCase();
                          return prdprice.ClientId == this._ss.OneClientInfo.ClientId
                        })

                        for (let x = 0; x < this.AllProductsSearch.length; x++) {
                          for (let y = 0; y < relevantPrices.length; y++) {
                            // let strid = relevantPrices[y].it
                            // relevantPrices[y].it = strid.toString().toLowerCase()
                            if (relevantPrices[y].ClientId === this._ss.OneClientInfo.ClientId && relevantPrices[y].it === this.AllProductsSearch[x].ProductId) {
                              this.AllProductsSearch[x].Price = relevantPrices[y].prc
                              this.AllProductsSearch[x].discount = relevantPrices[y].dsc
                              this.AllProductsSearch[x].MinPrice = relevantPrices[y].mn
                              this.AllProductsSearch[x].CPP = relevantPrices[y].prof
                              this._ss.SpecPriceSs.push(this.AllProductsSearch[x])
                            }
                          }
                        }

                        for (let x = 0; x < this._ss.AllProductsInfo.length; x++) {
                          if (this._ss.AllProductsInfo[x].ClientId === this._ss.OneClientInfo.ClientId && this._ss.AllProductsInfo[x].company === this._ss.OneClientInfo.company) {
                            this._ss.SpecPriceSs.push(this._ss.AllProductsInfo[x])
                          }
                        }

                        console.log(this.AllProductsSearch)
                        console.log(this._ss.SpecPriceSs)

                        for (let x = 0; x < this.AllProductsSearch.length; x++) {
                          for (let y = 0; y < this._ss.SpecPriceSs.length; y++) {
                            if (this.AllProductsSearch[x].ProductId === this._ss.SpecPriceSs[y].ProductId && this._ss.SpecPriceSs[y].NumOfTimes > 0) {
                              this.AllProductsSearch[x] = this._ss.SpecPriceSs[y]
                            }
                          }
                        }

                        for (let z = 0; z < this._ss.SpecPriceSs.length; z++) {
                          this._ss.SpecPriceSs[z].present = { icon: true, showContent: false }
                          let str = this._ss.SpecPriceSs[z].Product_Name
                          let strid = this._ss.SpecPriceSs[z].ProductId
                          this._ss.SpecPriceSs[z].Product_Name = str.toString().toLowerCase()
                          this._ss.SpecPriceSs[z].ProductId = strid.toString().toLowerCase()
                          this._ss.SpecPriceSs[z].TeudaQuantity = 0
                          this._ss.SpecPriceSs[z].TeudaPackQuantity = 0
                          this._ss.SpecPriceSs[z].TeudaBonusQuantity = 0
                          this._ss.SpecPriceSs[z].ChangePrice = this._ss.SpecPriceSs[z].NetPrice
                          this._ss.SpecPriceSs[z].ChangeDiscount = this._ss.SpecPriceSs[z].discount
                          this._ss.SpecPriceSs[z].TeudaTotalRow = 0
                          this._ss.SpecPriceSs[z].Heara = 'הוסף הערה...'
                          this._ss.SpecPriceSs[z].ShowPrice = this._ss.SpecPriceSs[z].Price
                        }

                        this.SaveSectionSearchOnlySpecPricessOrderByDate = this._ss.SpecPriceSs


                        for (let x = 0; x < this._ss.SpecPriceSs.length; x++) {
                          for (let y = 0; y < this.AllProductsSearch.length; y++) {
                            if (this._ss.SpecPriceSs[x].ProductId === this.AllProductsSearch[y].ProductId) {
                              this.AllProductsSearch[y] = this._ss.SpecPriceSs[x]

                            }

                          }
                        }

                        if (this.AllOrder.length > 0) {
                          for (let x = 0; x < this.AllOrder.length; x++) {
                            for (let y = 0; y < this._ss.SpecPriceSs.length; y++) {
                              if (this.AllOrder[x].ProductId === this._ss.SpecPriceSs[y].ProductId && this.AllOrder[x].Price === this.AllOrder[x].PermPrice) {
                                this.AllOrder[x].Price = this._ss.SpecPriceSs[y].NetPrice
                                this.AllOrder[x].ChangeDiscount = this._ss.SpecPriceSs[y].discount
                              }
                            }

                          }
                        }

                        if (this._ss.OneClientInfo.Cm !== "0") {

                          for (let m = 0; m < this._ss.FilterMigvan.length; m++) {

                            let data = this._ss.SpecPriceSs.find(ob => ob.ProductId === this._ss.FilterMigvan[m].it);
                            let data2 = this.AllProductsSearch.find(ob => ob.ProductId === this._ss.FilterMigvan[m].it);

                            if (data === undefined && data2 !== undefined) {

                              this._ss.SpecPriceSs.push(data2)
                            }

                          }

                          this.AllProductsSearch = this._ss.SpecPriceSs
                          this.OnlyRespondVAllProducts = this._ss.SpecPriceSs
                          if (this.AllOrder.length > 0) {
                            for (let x = 0; x < this.AllOrder.length; x++) {
                              let data = this._ss.SpecPriceSs.find(ob => ob.ProductId === this.AllOrder[x].ProductId);
                              if (data === undefined) {
                              } else {
                                this.HelpAllOrderMigvan.push(this.AllOrder[x])
                              }
                            }

                            this.AllOrder = this.HelpAllOrderMigvan

                          }

                          if (this.HasMahlakotMain !== 1) {

                            this.Groups = []
                            for (let x = 0; x < this.GroupsSearch.length; x++) {
                              let data = this.AllProductsSearch.find(ob => ob.IGC === this.GroupsSearch[x].GroupId);
                              if (data !== undefined) {
                                this.Groups.push(this.GroupsSearch[x])
                              }
                            }

                            this.GroupsSearch = this.Groups
                          }

                        } else {

                          //--בדיקה לפתיחת מחיר לפי תעודה
                          if (this._ss.DocTypeShrion === 2) {
                            for (let x = 0; x < this.AllProductsSearch.length; x++) {
                              this.AllProductsSearch[x].BP = 0
                              this.AllProductsSearch[x].BD = 0
                            }
                          }
                          //--בדיקה לפתיחת מחיר לפי תעודה

                          this._ss.SpecPriceSs = this.AllProductsSearch
                          this.OnlyRespondVAllProducts = this.AllProductsSearch

                        }
                        //--טבלת מבצע

                        this._ss.MivzaA = []

                        for (let x = 0; x < this.OnlyRespondVAllProducts.length; x++) {

                          if (this.OnlyRespondVAllProducts[x].discount !== 0) {

                            this._ss.MivzaA.push({
                              ItemCode: this.OnlyRespondVAllProducts[x].ProductId,
                              FromQty: 1,
                              ToQty: 9999,
                              PriceGet: this.OnlyRespondVAllProducts[x].Price,
                              NetPriceGet: this.OnlyRespondVAllProducts[x].NetPrice,
                              DiscountGet: this.OnlyRespondVAllProducts[x].discount,
                              BonusGet: 0,
                              Level: 1,
                              company: this._ss.OneClientInfo.company
                            })

                          }

                        }

                        //--טבלת מבצע

                        //--נקנו לאחרונה

                        if (this.IsHistFirst === '1') {
                          for (let x = 0; x < this.AllProductsSearch.length; x++) {
                            if (this._ss.DocType === 74) {
                              this.AllProductsSearch[x].qt = 0
                            }
                            if (this.AllProductsSearch[x].NumOfTimes > 0) {
                              this.SaveSectionSearch.push(this.AllProductsSearch[x])
                            }
                          }
                          if (this.SaveSectionSearch.length !== 0) {

                            if (this.SeeDateOrNumOfTimes === 'true') {

                              this.SaveSectionSearch = this.SaveSectionSearchOnlySpecPricessOrderByDate

                            } else {

                              this.SaveSectionSearch.sort(function (a, b) {
                                return b.NumOfTimes - a.NumOfTimes;
                              });

                            }

                            this.SearchProductInAllProducts = true
                            this.ChoosenSection = "נקנו לאחרונה"
                            this.LastBoughtOn = true

                            this.AllProducts = this.SaveSectionSearch

                            if (this.HasMainGroup !== "1") {
                              this.Groups = []
                              for (let x = 0; x < this.GroupsSearch.length; x++) {
                                let data = this.SaveSectionSearch.find(ob => ob.IGC === this.GroupsSearch[x].GroupId);
                                if (data !== undefined) {
                                  this.Groups.push(this.GroupsSearch[x])
                                }
                              }

                            }

                          } else {

                            this.AllProducts = this.AllProductsSearch

                            if (this.HasMahlakotMain !== 1) {

                              this.Groups = []
                              for (let x = 0; x < this.GroupsSearch.length; x++) {
                                let data = this.AllProductsSearch.find(ob => ob.IGC === this.GroupsSearch[x].GroupId);
                                if (data !== undefined) {
                                  this.Groups.push(this.GroupsSearch[x])
                                }
                              }

                              this.GroupsSearch = this.Groups
                            }
                          }
                        } else {
                          for (let x = 0; x < this.AllProductsSearch.length; x++) {
                            if (this._ss.DocType === 74) {
                              this.AllProductsSearch[x].qt = 0
                            }
                            this.AllProducts = this.AllProductsSearch
                          }

                          if (this.HasMahlakotMain !== 1) {

                            this.Groups = []
                            for (let x = 0; x < this.GroupsSearch.length; x++) {
                              let data = this.AllProductsSearch.find(ob => ob.IGC === this.GroupsSearch[x].GroupId);
                              if (data !== undefined) {
                                this.Groups.push(this.GroupsSearch[x])
                              }
                            }

                            this.GroupsSearch = this.Groups
                          }
                        }

                        //--נקנו לאחרונה

                        this.onepush = true
                        this.ExtraInfoClient = false

                        for (let x = 0; x < this.AllProducts.length; x++) {
                          this.AllProducts[x].TeudaTotalRow = 0
                          this.AllProducts[x].TeudaQuantity = 0
                          this.AllProducts[x].TeudaPackQuantity = 0
                          this.AllProducts[x].TeudaBonusQuantity = 0
                          this.AllProducts[x].ChangePrice = this.AllProducts[x].Price
                          this.AllProducts[x].ChangeDiscount = this.AllProducts[x].discount
                          this.AllProducts[x].NetPrice = this.AllProducts[x].NetPrice
                        }
                        setTimeout(() => {
                          this.FilterProductName()
                          this.GeneralFunction()
                        }, 200);
                      } else {
                        this.AllProducts = this.AllProductsSearch

                        this.onepush = true
                        this.ExtraInfoClient = false
                        setTimeout(() => {
                          this.FilterProductName()
                          this.GeneralFunction()
                        }, 200);
                      }


                    }
                  }
                  )


                }

              } else {

                this.Mode = this.online

                if (this._ss.DocType === 88) {

                  if (localStorage.getItem('ShirionProducts') !== null) {

                    this._ss.SpecPriceSs = []

                    this.ShirionProducts = decompress(localStorage.getItem('ShirionProducts'))
                    this.ShirionProducts = JSON.parse(this.ShirionProducts)

                    for (let x = 0; x < this.ShirionProducts.length; x++) {

                      if (this.ShirionProducts[x].ClientId === this._ss.OneClientInfo.ClientId && this.ShirionProducts[x].company === this._ss.OneClientInfo.company) {
                        this._ss.SpecPriceSs.push(this.ShirionProducts[x])
                      }

                    }

                    this.AllProductsSearch = this._ss.SpecPriceSs
                    for (let z = 0; z < this.AllProductsSearch.length; z++) {
                      this.AllProductsSearch[z].present = { icon: true, showContent: false }
                      // this.AllProductsSearch[z].ProductIdNoChange = this.AllProductsSearch[z].ProductId
                      let str = this.AllProductsSearch[z].Product_Name
                      let strid = this.AllProductsSearch[z].ProductId
                      this.AllProductsSearch[z].Product_Name = str.toString().toLowerCase()
                      this.AllProductsSearch[z].ProductId = strid.toString().toLowerCase()
                      this.AllProductsSearch[z].TeudaQuantity = 0
                      this.AllProductsSearch[z].TeudaPackQuantity = 0
                      this.AllProductsSearch[z].TeudaBonusQuantity = 0
                      this.AllProductsSearch[z].ChangePrice = this.AllProductsSearch[z].NetPrice
                      this.AllProductsSearch[z].ChangeDiscount = this.AllProductsSearch[z].discount
                      this.AllProductsSearch[z].TeudaTotalRow = 0
                      this.AllProductsSearch[z].Heara = 'הוסף הערה...'
                      this.AllProductsSearch[z].ShowPrice = this.AllProductsSearch[z].Price
                    }

                    this.AllProducts = this.AllProductsSearch

                    this.Groups = []
                    for (let x = 0; x < this.GroupsSearch.length; x++) {
                      let data = this.AllProductsSearch.find(ob => ob.IGC === this.GroupsSearch[x].GroupId);
                      if (data !== undefined) {
                        this.Groups.push(this.GroupsSearch[x])
                      }
                    }

                    this.GroupsSearch = this.Groups

                    this.onepush = true
                    this.ExtraInfoClient = false

                    for (let x = 0; x < this.AllProducts.length; x++) {
                      this.AllProducts[x].TeudaTotalRow = 0
                      this.AllProducts[x].TeudaQuantity = 0
                      this.AllProducts[x].TeudaPackQuantity = 0
                      this.AllProducts[x].TeudaBonusQuantity = 0
                      this.AllProducts[x].ChangePrice = this.AllProducts[x].Price
                      this.AllProducts[x].ChangeDiscount = this.AllProducts[x].discount
                      this.AllProducts[x].NetPrice = this.AllProducts[x].NetPrice
                    }
                    setTimeout(() => {
                      this.FilterProductName()
                      this.GeneralFunction()
                    }, 200);

                  } else {
                    alert("תקלה בקבלת שריון ");
                    this.router.navigate(['clients'])

                  }

                } else {

                  /////////
                  if (this._ss.AllProductsInfo !== null && this._ss.AllProductsPricess !== null) {

                    this._ss.SpecPriceSs = []

                    const relevantPrices = this._ss.AllProductsPricess.filter(prdprice => {
                      prdprice.it = prdprice.it.toString().toLowerCase()
                      return prdprice.ClientId == this._ss.OneClientInfo.ClientId
                    });


                    for (let x = 0; x < this.AllProductsSearch.length; x++) {
                      for (let y = 0; y < relevantPrices.length; y++) {
                        // let strid = relevantPrices[y].it
                        // relevantPrices[y].it = strid.toString().toLowerCase()
                        if (relevantPrices[y].it === this.AllProductsSearch[x].ProductId) {
                          this.AllProductsSearch[x].Price = relevantPrices[y].prc
                          this.AllProductsSearch[x].discount = relevantPrices[y].dsc
                          this.AllProductsSearch[x].MinPrice = relevantPrices[y].mn
                          this.AllProductsSearch[x].CPP = relevantPrices[y].prof
                          this._ss.SpecPriceSs.push(this.AllProductsSearch[x])
                        }
                      }
                    }


                    for (let x = 0; x < this._ss.AllProductsInfo.length; x++) {
                      if (this._ss.AllProductsInfo[x].ClientId === this._ss.OneClientInfo.ClientId && this._ss.AllProductsInfo[x].company === this._ss.OneClientInfo.company) {
                        this._ss.SpecPriceSs.push(this._ss.AllProductsInfo[x])
                      }
                    }

                    const specPriceSsWithNumOfTimes = this._ss.SpecPriceSs.filter(spec => spec.NumOfTimes > 0)

                    for (let x = 0; x < this.AllProductsSearch.length; x++) {
                      for (let y = 0; y < specPriceSsWithNumOfTimes.length; y++) {
                        if (this.AllProductsSearch[x].ProductId === specPriceSsWithNumOfTimes[y].ProductId) {
                          this.AllProductsSearch[x] = specPriceSsWithNumOfTimes[y]
                        }
                      }
                    }

                    for (let z = 0; z < this._ss.SpecPriceSs.length; z++) {
                      this._ss.SpecPriceSs[z].present = { icon: true, showContent: false }
                      // this._ss.SpecPriceSs[z].ProductIdNoChange = this._ss.SpecPriceSs[z].ProductId
                      let str = this._ss.SpecPriceSs[z].Product_Name
                      let strid = this._ss.SpecPriceSs[z].ProductId
                      this._ss.SpecPriceSs[z].Product_Name = str.toString().toLowerCase()
                      this._ss.SpecPriceSs[z].ProductId = strid.toString().toLowerCase()
                      this._ss.SpecPriceSs[z].TeudaQuantity = 0
                      this._ss.SpecPriceSs[z].TeudaPackQuantity = 0
                      this._ss.SpecPriceSs[z].TeudaBonusQuantity = 0
                      this._ss.SpecPriceSs[z].ChangePrice = this._ss.SpecPriceSs[z].NetPrice
                      this._ss.SpecPriceSs[z].ChangeDiscount = this._ss.SpecPriceSs[z].discount
                      this._ss.SpecPriceSs[z].TeudaTotalRow = 0
                      this._ss.SpecPriceSs[z].Heara = 'הוסף הערה...'
                      this._ss.SpecPriceSs[z].ShowPrice = this._ss.SpecPriceSs[z].Price
                    }

                    this.SaveSectionSearchOnlySpecPricessOrderByDate = this._ss.SpecPriceSs

                    for (let x = 0; x < this._ss.SpecPriceSs.length; x++) {
                      for (let y = 0; y < this.AllProductsSearch.length; y++) {
                        if (this._ss.SpecPriceSs[x].ProductId === this.AllProductsSearch[y].ProductId) {
                          this.AllProductsSearch[y] = this._ss.SpecPriceSs[x]

                        }

                      }
                    }

                    if (this.AllOrder.length > 0) {
                      for (let x = 0; x < this.AllOrder.length; x++) {
                        for (let y = 0; y < this._ss.SpecPriceSs.length; y++) {
                          if (this.AllOrder[x].ProductId === this._ss.SpecPriceSs[y].ProductId && this.AllOrder[x].Price === this.AllOrder[x].PermPrice) {
                            this.AllOrder[x].Price = this._ss.SpecPriceSs[y].NetPrice
                            this.AllOrder[x].ChangeDiscount = this._ss.SpecPriceSs[y].discount
                          }
                        }

                      }
                    }

                    if (this._ss.OneClientInfo.Cm !== "0") {

                      for (let m = 0; m < this._ss.FilterMigvan.length; m++) {

                        let data = this._ss.SpecPriceSs.find(ob => ob.ProductId === this._ss.FilterMigvan[m].it);
                        let data2 = this.AllProductsSearch.find(ob => ob.ProductId === this._ss.FilterMigvan[m].it);

                        if (data === undefined && data2 !== undefined) {

                          this._ss.SpecPriceSs.push(data2)
                        }

                      }

                      this.AllProductsSearch = this._ss.SpecPriceSs
                      this.OnlyRespondVAllProducts = this._ss.SpecPriceSs
                      if (this.AllOrder.length > 0) {
                        for (let x = 0; x < this.AllOrder.length; x++) {
                          let data = this._ss.SpecPriceSs.find(ob => ob.ProductId === this.AllOrder[x].ProductId);
                          if (data === undefined) {
                          } else {
                            this.HelpAllOrderMigvan.push(this.AllOrder[x])
                          }
                        }

                        this.AllOrder = this.HelpAllOrderMigvan

                      }

                      if (this.HasMahlakotMain !== 1) {

                        this.Groups = []
                        for (let x = 0; x < this.GroupsSearch.length; x++) {
                          let data = this.AllProductsSearch.find(ob => ob.IGC === this.GroupsSearch[x].GroupId);
                          if (data !== undefined) {
                            this.Groups.push(this.GroupsSearch[x])
                          }
                        }

                        this.GroupsSearch = this.Groups
                      }

                    } else {

                      //--בדיקה לפתיחת מחיר לפי תעודה
                      if (this._ss.DocTypeShrion === 2) {
                        for (let x = 0; x < this.AllProductsSearch.length; x++) {
                          this.AllProductsSearch[x].BP = 0
                          this.AllProductsSearch[x].BD = 0
                        }
                      }
                      //--בדיקה לפתיחת מחיר לפי תעודה

                      this._ss.SpecPriceSs = this.AllProductsSearch
                      this.OnlyRespondVAllProducts = this.AllProductsSearch

                    }
                    //--טבלת מבצע

                    this._ss.MivzaA = []

                    for (let x = 0; x < this.OnlyRespondVAllProducts.length; x++) {

                      if (this.OnlyRespondVAllProducts[x].discount !== 0) {

                        this._ss.MivzaA.push({
                          ItemCode: this.OnlyRespondVAllProducts[x].ProductId,
                          FromQty: 1,
                          ToQty: 9999,
                          PriceGet: this.OnlyRespondVAllProducts[x].Price,
                          NetPriceGet: this.OnlyRespondVAllProducts[x].NetPrice,
                          DiscountGet: this.OnlyRespondVAllProducts[x].discount,
                          BonusGet: 0,
                          Level: 1,
                          company: this._ss.OneClientInfo.company
                        })

                      }

                    }

                    //--טבלת מבצע

                    //--נקנו לאחרונה

                    if (this.IsHistFirst === '1') {
                      for (let x = 0; x < this.AllProductsSearch.length; x++) {
                        if (this._ss.DocType === 74) {
                          this.AllProductsSearch[x].qt = 0
                        }
                        if (this.AllProductsSearch[x].NumOfTimes > 0) {
                          this.SaveSectionSearch.push(this.AllProductsSearch[x])
                        }
                      }
                      if (this.SaveSectionSearch.length !== 0) {

                        if (this.SeeDateOrNumOfTimes === 'true') {

                          this.SaveSectionSearch = this.SaveSectionSearchOnlySpecPricessOrderByDate

                        } else {

                          this.SaveSectionSearch.sort(function (a, b) {
                            return b.NumOfTimes - a.NumOfTimes;
                          });

                        }

                        this.SearchProductInAllProducts = true
                        this.ChoosenSection = "נקנו לאחרונה"
                        this.LastBoughtOn = true

                        this.AllProducts = this.SaveSectionSearch

                        if (this.HasMainGroup !== "1") {
                          this.Groups = []
                          for (let x = 0; x < this.GroupsSearch.length; x++) {
                            let data = this.SaveSectionSearch.find(ob => ob.IGC === this.GroupsSearch[x].GroupId);
                            if (data !== undefined) {
                              this.Groups.push(this.GroupsSearch[x])
                            }
                          }

                        }

                      } else {

                        this.AllProducts = this.AllProductsSearch

                        if (this.HasMahlakotMain !== 1) {

                          this.Groups = []
                          for (let x = 0; x < this.GroupsSearch.length; x++) {
                            let data = this.AllProductsSearch.find(ob => ob.IGC === this.GroupsSearch[x].GroupId);
                            if (data !== undefined) {
                              this.Groups.push(this.GroupsSearch[x])
                            }
                          }

                          this.GroupsSearch = this.Groups
                        }
                      }
                    } else {
                      for (let x = 0; x < this.AllProductsSearch.length; x++) {
                        if (this._ss.DocType === 74) {
                          this.AllProductsSearch[x].qt = 0
                        }
                        this.AllProducts = this.AllProductsSearch
                      }

                      if (this.HasMahlakotMain !== 1) {

                        this.Groups = []
                        for (let x = 0; x < this.GroupsSearch.length; x++) {
                          let data = this.AllProductsSearch.find(ob => ob.IGC === this.GroupsSearch[x].GroupId);
                          if (data !== undefined) {
                            this.Groups.push(this.GroupsSearch[x])
                          }
                        }

                        this.GroupsSearch = this.Groups
                      }
                    }

                    //--נקנו לאחרונה

                    this.onepush = true
                    this.ExtraInfoClient = false

                    for (let x = 0; x < this.AllProducts.length; x++) {
                      this.AllProducts[x].TeudaTotalRow = 0
                      this.AllProducts[x].TeudaQuantity = 0
                      this.AllProducts[x].TeudaPackQuantity = 0
                      this.AllProducts[x].TeudaBonusQuantity = 0
                      this.AllProducts[x].ChangePrice = this.AllProducts[x].Price
                      this.AllProducts[x].ChangeDiscount = this.AllProducts[x].discount
                      this.AllProducts[x].NetPrice = this.AllProducts[x].NetPrice
                    }
                    setTimeout(() => {
                      this.FilterProductName()
                      this.GeneralFunction()
                    }, 200);
                  } else {
                    this.AllProducts = this.AllProductsSearch

                    this.onepush = true
                    this.ExtraInfoClient = false
                    setTimeout(() => {
                      this.FilterProductName()
                      this.GeneralFunction()
                    }, 200);
                  }

                }


              }
            }

          }

        }

      } else {
        this.router.navigate(['clients'])
      }

    }

  }

  ngOnDestroy() {
    this.windowVisibilitySubscription$.unsubscribe()
  }

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>


  public isConnectionFastEnough() {
    return (window && window?.navigator && window.navigator['connection'] && window.navigator['connection']['downlink'] && window.navigator['connection']['downlink'] > 0.5) ?? true
  }

  returnSearchOptionInitialSelected() {
    switch (this._ss.CustomerInformation?.CustChange5) {
      case '0':
      case undefined:
        return ''

      case '1':
        return "Name"

      case '2':
        return "Code"

      case '3':
        return "Barcode"

      default:
        return ''
    }
  }

  public FilterProductName() {

    // TODO Check if can be replaced
    // for (let i = 0; i < this.AllProductsSearch.length; i++) {
    //   product.Product_NameFilterd = product.Product_Name.replace(/[\/r]/gi,"")
    // }

    const shouldSkipCharacter = (str:string) => ["/","r","x","+","-"].includes(str)


    for (let x = 0; x < this.AllProductsSearch.length; x++) {

      this.AllProductsSearch[x].Product_NameFilterd = this.AllProductsSearch[x].Product_Name.toLowerCase()
      this.AllProductsSearch[x].ProductIdFilterd = this.AllProductsSearch[x].ProductId.toLowerCase()

      for (let y = 0; y < this.AllProductsSearch[x].Product_NameFilterd.length; y++) {
        if (shouldSkipCharacter(this.AllProductsSearch[x].Product_NameFilterd.toString().slice(y, y + 1))) {
          this.AllProductsSearch[x].Product_NameFilterd =
          this.AllProductsSearch[x].Product_NameFilterd.slice(0, y) + this.AllProductsSearch[x].Product_NameFilterd.slice(y + 1);
        }
      }

      for (let y = 0; y < this.AllProductsSearch[x].ProductIdFilterd.length; y++) {
        if (shouldSkipCharacter(this.AllProductsSearch[x].ProductIdFilterd.toString().slice(y, y + 1))) {
          this.AllProductsSearch[x].ProductIdFilterd =
          this.AllProductsSearch[x].ProductIdFilterd.slice(0, y) + this.AllProductsSearch[x].ProductIdFilterd.slice(y + 1);
        }
      }

    }

  }
  //==========================================================================================================================================================>
  public ShowTotal() {

    if (this._ss.SeeTotalPrice === 1) {
      this._ss.SeeTotalPrice = 0
    } else {
      this._ss.SeeTotalPrice = 1
    }

  }
  //==========================================================================================================================================================>
  public Heshbonit
  public HeshbonitClickPop = false
  //==========================================================================================================================================================>
  public HeshbonitClick(DocDocNum, Company) {

    this.HeshbonitClickPop = true
    this.Heshbonit = []

    this._ss.GetOneTeudaAgentNew(DocDocNum, Company).subscribe(
      res => {

        this.Heshbonit = res
        this.Heshbonit = this.Heshbonit.recordset

      }

    )

  }

  public CloseHeshbonitPop() {

    this.HeshbonitClickPop = false

  }
  //==========================================================================================================================================================>
  public qtnumhelp = 0
  public BDnumhelp = 0
  public BPnumhelp = 0
  public BBnumhelp = 0
  public CloseKeybord(product, i) {
    this.showPresentContent(i)
    // for(let x =0;x<this.AllProducts.length;x++){
    //   if(this.AllProducts[x].ProductId === product){
    //     this.qtnumhelp = this.AllProducts[x].qt

    //     this.AllProducts[x].qt  = 10
    //     setTimeout(() => {
    //       this.AllProducts[x].qt  = this.qtnumhelp
    //       this.showPresentContent(i)

    //     }, 100);

    setTimeout(() => {
      this.GeneralFunction()
    }, 200);

    //   }
    // }

  }
  //==========================================================================================================================================================>
  public StockAlert = false

  public CloseStockAlert() {
    this.StockAlert = false
  }
  //==========================================================================================================================================================>
  public ProductPackOptions
  public ProductPackOptionsPop = false
  public Kamot

  public GetItemPackOptions(ProductId, event) {

    this.Kamot = ProductId

    this.ProductPackOptions = []

    this._ss.GetPackOptionsService(ProductId).subscribe(
      res => {

        this.ProductPackOptions = res
        this.ProductPackOptions = this.ProductPackOptions.recordset

        if (this.ProductPackOptions.length > 1) {

          this.ProductPackOptionsPop = true

        }

      }
    )

  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  public CloseProductKmotPop() {
    this.ProductPackOptionsPop = false
  }

  public ChangeKamotProduct(ProductID, UnitPerPack, PriceChange) {

    if (PriceChange === 0) {
      PriceChange = 1
    }


    for (let x = 0; x < this.AllProducts.length; x++) {
      if (this.AllProducts[x].ProductId === ProductID) {
        this.AllProducts[x].ItemPack = UnitPerPack
        this.AllProducts[x].Price *= PriceChange
        this.AllProducts[x].NetPrice *= PriceChange
      }
    }

    for (let x = 0; x < this.AllOrder.length; x++) {
      if (this.AllOrder[x].ProductId === ProductID) {
        this.AllOrder[x].ItemPack = UnitPerPack
        this.AllOrder[x].Price *= PriceChange
      }
    }

    for (let x = 0; x < this.AllProductsSearch.length; x++) {
      if (this.AllProductsSearch[x].ProductId === ProductID) {
        this.AllProductsSearch[x].ItemPack = UnitPerPack
        this.AllProductsSearch[x].Price *= PriceChange
        this.AllProductsSearch[x].NetPrice *= PriceChange
      }
    }

    for (let x = 0; x < this.SaveSectionSearch.length; x++) {
      if (this.SaveSectionSearch[x].ProductId === ProductID) {
        this.SaveSectionSearch[x].ItemPack = UnitPerPack
        this.SaveSectionSearch[x].Price *= PriceChange
        this.SaveSectionSearch[x].NetPrice *= PriceChange
      }
    }


    let data = this.AllOrder.find(ob => ob.ProductId === ProductID);

    if (data) {
      this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].TeudaPackQuantity * UnitPerPack
      this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].Price
      localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
    }


    this.GeneralFunction()

    this.ProductPackOptionsPop = false

  }

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  public ChangeKamotProductInput(ProductID) {

    if (this.form.controls['ItemPackInput'].value !== null) {

      for (let x = 0; x < this.AllProducts.length; x++) {
        if (this.AllProducts[x].ProductId === ProductID) {
          this.AllProducts[x].ItemPack = this.form.controls['ItemPackInput'].value
        }
      }

      for (let x = 0; x < this.AllOrder.length; x++) {
        if (this.AllOrder[x].ProductId === ProductID) {
          this.AllOrder[x].ItemPack = this.form.controls['ItemPackInput'].value

        }
      }

      for (let x = 0; x < this.AllProductsSearch.length; x++) {
        if (this.AllProductsSearch[x].ProductId === ProductID) {
          this.AllProductsSearch[x].ItemPack = this.form.controls['ItemPackInput'].value

        }
      }

      for (let x = 0; x < this.SaveSectionSearch.length; x++) {
        if (this.SaveSectionSearch[x].ProductId === ProductID) {
          this.SaveSectionSearch[x].ItemPack = this.form.controls['ItemPackInput'].value

        }
      }

      let data = this.AllOrder.find(ob => ob.ProductId === ProductID);

      if (data) {
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].TeudaPackQuantity * this.form.controls['ItemPackInput'].value
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].Price
        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
      }

      this.GeneralFunction()

    } else {

      for (let x = 0; x < this.AllProducts.length; x++) {
        if (this.AllProducts[x].ProductId === ProductID) {
          this.AllProducts[x].ItemPack = 1
        }
      }

      for (let x = 0; x < this.AllOrder.length; x++) {
        if (this.AllOrder[x].ProductId === ProductID) {
          this.AllOrder[x].ItemPack = 1

        }
      }

      for (let x = 0; x < this.AllProductsSearch.length; x++) {
        if (this.AllProductsSearch[x].ProductId === ProductID) {
          this.AllProductsSearch[x].ItemPack = 1

        }
      }

      for (let x = 0; x < this.SaveSectionSearch.length; x++) {
        if (this.SaveSectionSearch[x].ProductId === ProductID) {
          this.SaveSectionSearch[x].ItemPack = 1

        }
      }

      let data = this.AllOrder.find(ob => ob.ProductId === ProductID);

      if (data) {
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].TeudaPackQuantity * 1
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].ArizotPrice * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductID))].Price
        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
      }

      this.GeneralFunction()

    }

  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  public FilterGroup = []


  public FilterGroups(mg) {

    this.Groups = []
    this.GroupsSearch = []

    if (this._ss.AllSavedMahlakot === null) {

      if (localStorage.getItem('AllSavedMahlakot') !== null) {

        this._ss.AllSavedMahlakot = localStorage.getItem('AllSavedMahlakot')
        this._ss.AllSavedMahlakot = JSON.parse(this._ss.AllSavedMahlakot)

        for (let x = 0; x < this._ss.AllSavedMahlakot.length; x++) {
          if (this._ss.AllSavedMahlakot[x].mg === mg) {

            this.Groups.push(this._ss.AllSavedMahlakot[x])

          }
        }
        this.GroupsSearch = this.Groups

      } else {

        this._ss.SecondGroupSecond().subscribe(
          res => {

            this._ss.AllSavedMahlakot = res
            this._ss.AllSavedMahlakot = this._ss.AllSavedMahlakot.recordset
            localStorage.setItem('AllSavedMahlakot', JSON.stringify(this._ss.AllSavedMahlakot))
            for (let x = 0; x < this._ss.AllSavedMahlakot.length; x++) {
              if (this._ss.AllSavedMahlakot[x].mg === mg) {

                this.Groups.push(this._ss.AllSavedMahlakot[x])

              }
            }
            this.GroupsSearch = this.Groups
          }
        )

      }

    } else {

      for (let x = 0; x < this._ss.AllSavedMahlakot.length; x++) {
        if (this._ss.AllSavedMahlakot[x].mg === mg) {

          this.Groups.push(this._ss.AllSavedMahlakot[x])

        }
      }
      this.GroupsSearch = this.Groups

    }



    // this._ss.SecondGroup(mg).subscribe(
    //   res=>{

    //     this.Groups = res
    //     this.Groups = this.Groups.recordset
    //     this.GroupsSearch = this.Groups

    //   }
    // )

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
  //==========================================================================================================================================================>
  public OpenSanen() {

    this.showSortPopupSanen = true

    setTimeout(() => {


      for (let x = 0; x < this.ItemRxtraSanenArray.length; x++) {
        if (document.getElementById(this.ItemRxtraSanenArray[x].ItemExtra1) !== null) {

          document.getElementById(this.ItemRxtraSanenArray[x].ItemExtra1).style.backgroundColor = "#38D88B"

        }
      }
    }, 150);

  }

  public SanenChecked(ItemExtra1) {

    window.scrollTo(0, 0);
    this.ProductCard = false
    this.SearchErrorPop = false
    this.SearchProductInAllProducts = true
    this.ChoosenSection = "מוצרים מסינון"
    this.AllProducts = []
    this.SaveSectionSearch = []
    this.FormReset()



    let data = this.ItemRxtraSanenArray.find(ob => ob.ItemExtra1 === ItemExtra1);

    if (data === undefined) {

      this.ItemRxtraSanenArray.push({ ItemExtra1: ItemExtra1 })

      document.getElementById(ItemExtra1).style.backgroundColor = "#38D88B"

    } else {

      this.ItemRxtraSanenArray.splice(this.ItemRxtraSanenArray.indexOf(this.ItemRxtraSanenArray.find(ob => ob.ItemExtra1 === ItemExtra1)), 1);

      document.getElementById(ItemExtra1).style.backgroundColor = "white"

    }

    if (!this.ItemRxtraSanenArray.length) {
      this.AllProducts = this.AllProductsSearch
    } else {



      for (let x = 0; x < this.ItemRxtraSanenArray.length; x++) {
        for (let y = 0; y < this.AllProductsSearch.length; y++) {
          if (this.ItemRxtraSanenArray[x].ItemExtra1 === this.AllProductsSearch[y].ItemExtra1) {

            this.AllProducts.push(this.AllProductsSearch[y])

            this.SaveSectionSearch.push(this.AllProductsSearch[y])
          }
        }
      }
    }

    setTimeout(() => {

      this.GeneralFunction()

    }, 100);

  }

  public SearchItemExtra() {

    this.ItemExtraOne = []

    if (this.form.controls['ExtraSearch'].value === "" || this.form.controls['ExtraSearch'].value.length === 0) {
      for (let x = 0; x < this.ItemExtraOneSearch.length; x++) {

        this.ItemExtraOne.push(this.ItemExtraOneSearch[x])

      }
    }
    if (this.form.controls['ExtraSearch'].value.length === 1) {
      for (let x = 0; x < this.ItemExtraOneSearch.length; x++) {
        if (this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(0, 1) === this.form.controls['ExtraSearch'].value.toString().slice(0, 1)
        ) {
          this.ItemExtraOne.push(this.ItemExtraOneSearch[x])
        }
      }
    }
    if (this.form.controls['ExtraSearch'].value.length === 2) {
      for (let x = 0; x < this.ItemExtraOneSearch.length; x++) {
        if (this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(0, 2) === this.form.controls['ExtraSearch'].value.toString().slice(0, 2)
        ) {
          this.ItemExtraOne.push(this.ItemExtraOneSearch[x])
        }
      }
    }
    if (this.form.controls['ExtraSearch'].value.length === 3) {
      for (let x = 0; x < this.ItemExtraOneSearch.length; x++) {
        if (this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(0, 3) === this.form.controls['ExtraSearch'].value.toString().slice(0, 3) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(1, 4) === this.form.controls['ExtraSearch'].value.toString().slice(0, 3) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(2, 5) === this.form.controls['ExtraSearch'].value.toString().slice(0, 3) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(3, 6) === this.form.controls['ExtraSearch'].value.toString().slice(0, 3) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(4, 7) === this.form.controls['ExtraSearch'].value.toString().slice(0, 3) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(5, 8) === this.form.controls['ExtraSearch'].value.toString().slice(0, 3) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(6, 9) === this.form.controls['ExtraSearch'].value.toString().slice(0, 3) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(7, 10) === this.form.controls['ExtraSearch'].value.toString().slice(0, 3) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(8, 11) === this.form.controls['ExtraSearch'].value.toString().slice(0, 3) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(9, 12) === this.form.controls['ExtraSearch'].value.toString().slice(0, 3) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(10, 13) === this.form.controls['ExtraSearch'].value.toString().slice(0, 3) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(11, 14) === this.form.controls['ExtraSearch'].value.toString().slice(0, 3) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(12, 15) === this.form.controls['ExtraSearch'].value.toString().slice(0, 3)
        ) {
          this.ItemExtraOne.push(this.ItemExtraOneSearch[x])
        }
      }
    }
    if (this.form.controls['ExtraSearch'].value.length === 4) {
      for (let x = 0; x < this.ItemExtraOneSearch.length; x++) {
        if (this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(0, 4) === this.form.controls['ExtraSearch'].value.toString().slice(0, 4) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(1, 5) === this.form.controls['ExtraSearch'].value.toString().slice(0, 4) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(2, 6) === this.form.controls['ExtraSearch'].value.toString().slice(0, 4) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(3, 7) === this.form.controls['ExtraSearch'].value.toString().slice(0, 4) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(4, 8) === this.form.controls['ExtraSearch'].value.toString().slice(0, 4) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(5, 9) === this.form.controls['ExtraSearch'].value.toString().slice(0, 4) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(6, 10) === this.form.controls['ExtraSearch'].value.toString().slice(0, 4) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(7, 11) === this.form.controls['ExtraSearch'].value.toString().slice(0, 4) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(8, 12) === this.form.controls['ExtraSearch'].value.toString().slice(0, 4) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(9, 13) === this.form.controls['ExtraSearch'].value.toString().slice(0, 4) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(10, 14) === this.form.controls['ExtraSearch'].value.toString().slice(0, 4) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(11, 15) === this.form.controls['ExtraSearch'].value.toString().slice(0, 4)
        ) {
          this.ItemExtraOne.push(this.ItemExtraOneSearch[x])
        }
      }
    }
    if (this.form.controls['ExtraSearch'].value.length === 5) {
      for (let x = 0; x < this.ItemExtraOneSearch.length; x++) {
        if (this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(0, 5) === this.form.controls['ExtraSearch'].value.toString().slice(0, 5) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(1, 6) === this.form.controls['ExtraSearch'].value.toString().slice(0, 5) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(2, 7) === this.form.controls['ExtraSearch'].value.toString().slice(0, 5) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(3, 8) === this.form.controls['ExtraSearch'].value.toString().slice(0, 5) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(4, 9) === this.form.controls['ExtraSearch'].value.toString().slice(0, 5) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(5, 10) === this.form.controls['ExtraSearch'].value.toString().slice(0, 5) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(6, 11) === this.form.controls['ExtraSearch'].value.toString().slice(0, 5) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(7, 12) === this.form.controls['ExtraSearch'].value.toString().slice(0, 5) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(8, 13) === this.form.controls['ExtraSearch'].value.toString().slice(0, 5) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(9, 14) === this.form.controls['ExtraSearch'].value.toString().slice(0, 5) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(10, 15) === this.form.controls['ExtraSearch'].value.toString().slice(0, 5)
        ) {
          this.ItemExtraOne.push(this.ItemExtraOneSearch[x])
        }
      }
    }
    if (this.form.controls['ExtraSearch'].value.length === 6) {
      for (let x = 0; x < this.ItemExtraOneSearch.length; x++) {
        if (this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(0, 6) === this.form.controls['ExtraSearch'].value.toString().slice(0, 6) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(1, 7) === this.form.controls['ExtraSearch'].value.toString().slice(0, 6) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(2, 8) === this.form.controls['ExtraSearch'].value.toString().slice(0, 6) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(3, 9) === this.form.controls['ExtraSearch'].value.toString().slice(0, 6) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(4, 10) === this.form.controls['ExtraSearch'].value.toString().slice(0, 6) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(5, 11) === this.form.controls['ExtraSearch'].value.toString().slice(0, 6) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(6, 12) === this.form.controls['ExtraSearch'].value.toString().slice(0, 6) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(7, 13) === this.form.controls['ExtraSearch'].value.toString().slice(0, 6) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(8, 14) === this.form.controls['ExtraSearch'].value.toString().slice(0, 6) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(9, 15) === this.form.controls['ExtraSearch'].value.toString().slice(0, 6)
        ) {
          this.ItemExtraOne.push(this.ItemExtraOneSearch[x])
        }
      }
    }
    if (this.form.controls['ExtraSearch'].value.length === 7) {
      for (let x = 0; x < this.ItemExtraOneSearch.length; x++) {
        if (this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(0, 7) === this.form.controls['ExtraSearch'].value.toString().slice(0, 7) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(1, 8) === this.form.controls['ExtraSearch'].value.toString().slice(0, 7) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(2, 9) === this.form.controls['ExtraSearch'].value.toString().slice(0, 7) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(3, 10) === this.form.controls['ExtraSearch'].value.toString().slice(0, 7) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(4, 11) === this.form.controls['ExtraSearch'].value.toString().slice(0, 7) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(5, 12) === this.form.controls['ExtraSearch'].value.toString().slice(0, 7) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(6, 13) === this.form.controls['ExtraSearch'].value.toString().slice(0, 7) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(7, 14) === this.form.controls['ExtraSearch'].value.toString().slice(0, 7) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(8, 15) === this.form.controls['ExtraSearch'].value.toString().slice(0, 7)
        ) {
          this.ItemExtraOne.push(this.ItemExtraOneSearch[x])
        }
      }
    }
    if (this.form.controls['ExtraSearch'].value.length === 8) {
      for (let x = 0; x < this.ItemExtraOneSearch.length; x++) {
        if (this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(0, 8) === this.form.controls['ExtraSearch'].value.toString().slice(0, 8) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(1, 9) === this.form.controls['ExtraSearch'].value.toString().slice(0, 8) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(2, 10) === this.form.controls['ExtraSearch'].value.toString().slice(0, 8) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(3, 11) === this.form.controls['ExtraSearch'].value.toString().slice(0, 8) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(4, 12) === this.form.controls['ExtraSearch'].value.toString().slice(0, 8) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(5, 13) === this.form.controls['ExtraSearch'].value.toString().slice(0, 8) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(6, 14) === this.form.controls['ExtraSearch'].value.toString().slice(0, 8) ||
          this.ItemExtraOneSearch[x].ItemExtra1.toString().slice(7, 15) === this.form.controls['ExtraSearch'].value.toString().slice(0, 8)
        ) {
          this.ItemExtraOne.push(this.ItemExtraOneSearch[x])
        }
      }
    }

    setTimeout(() => {

      for (let x = 0; x < this.ItemRxtraSanenArray.length; x++) {
        if (document.getElementById(this.ItemRxtraSanenArray[x].ItemExtra1) !== null) {

          document.getElementById(this.ItemRxtraSanenArray[x].ItemExtra1).style.backgroundColor = "#38D88B"

        }
      }
    }, 150);

  }

  public CloseSanen() {

    this.showSortPopupSanen = false


  }
  //==========================================================================================================================================================>
  public SearchStyleChange() {

    this.showHideMenu(false)

    if (this._ss.SearchStyle === 0) {
      this._ss.SearchStyle = 1
      localStorage.setItem("SearchStyle", "1")
    } else {
      this._ss.SearchStyle = 0
      localStorage.setItem("SearchStyle", "0")
    }

  }
  //==========================================================================================================================================================>
  public MoveToDohot() {

    this._ss.BackToProductsFromTeuda = this.AllProducts
    this._ss.FromProductsToDohot = true
    this.router.navigate(['dohot'])
  }

  public MoveToDailyReport() {

    this.router.navigate(['dailyreport'])

  }

  public BackToHome() {

    this.router.navigate(['home'])

  }

  public NoAmount = []

  public MoveToTeuda() {

    console.log(this.AllOrder)

    this._ss.BackToProductsFromTeuda = this.AllProducts
    this._ss.allProductsSearchForTeudaCheck = this.AllProductsSearch
    this.ShowMainTeudaIcon = false

    // this.online = window.navigator.onLine;

    // if (this.Mode === false || this.online === false) {

    //   this.NoConnection = true
    //   this.virtualScroll.scrollToIndex(0);
    //   window.scrollTo(0, 0);
    //   this.AllProducts = []
    //   setTimeout(() => {
    //     this.ShowMainTeudaIcon = true
    //     this.NoConnection = false
    //     this.KolHamozarim()
    //   }, 6000);

    // } else {

    // for (let x = 0; x < this.AllOrder.length; x++) {
    //   const {TeudaPackQuantity,TeudaQuantity,TeudaBonusQuantity} = this.AllOrder[x]

    //   if (TeudaPackQuantity > 0 && TeudaQuantity > 0 && TeudaBonusQuantity > 0) {

    //     this.NoAmount.push(this.AllOrder[x])

    //   }
    // }

    this.NoAmount = this.AllOrder.filter(order => order.TeudaPackQuantity > 0 || order.TeudaQuantity > 0 || order.TeudaBonusQuantity > 0)

    if (this.NoAmount.length !== 0) {

      if (this._ss.OrderInProcess === false) {

        this.AllOrder = this.NoAmount
        for (let x = 0; x < this.AllOrder.length; x++) {
          for (let y = 0; y < this.AllProductsSearch.length; y++) {
            if (this.AllOrder[x].ProductId === this.AllProductsSearch[y].ProductId) {
              this.AllOrder[x].PermPrice = this.AllProductsSearch[y].ShowPrice
            }
          }
        }
        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        this.router.navigate(['teuda'])

      } else {
        this.ShowMainTeudaIcon = true
        alert("תעודה בתהליך אנא המתן")

      }

    } else {
      // window.location.reload()
      alert(" חייב להזין כמות או בונוס ")
      this.ShowMainTeudaIcon = true
      //   localStorage.removeItem("AllOrder"+this._ss.OneClientInfo.ClientId+this._ss.DocType+this._ss.OneClientInfo.company)
      //   if(localStorage.getItem("HearaNewOrder"+this._ss.OneClientInfo.ClientId+this._ss.DocType+this._ss.OneClientInfo.company)!==null){
      //     localStorage.removeItem("HearaNewOrder"+this._ss.OneClientInfo.ClientId+this._ss.DocType+this._ss.OneClientInfo.company)
      //  }

      //  this.form.reset()
      //  this.GeneralFunction()
      //  this.router.navigate(['teuda'])
    }

    // }

  }

  public BackToClients() {

    this.router.navigate(['clients'])

  }

  public MoveToClientCard() {

    this._ss.BackToProductsFromTeuda = this.AllProducts
    this._ss.BackFromClientCard = true
    this.router.navigate(['clientcard'])
  }
  //==========================================================================================================================================================>
  public SearchClear() {

    this.form.controls['HearaForProduct'].reset()
    this.form.controls['ChangeDiscount'].reset()
    this.form.controls['ChangePrice'].reset()
    this.form.controls['Yehidot'].reset()
    this.form.controls['Arizot'].reset()
    this.form.controls['ProductSearch'].reset()
    this.form.controls['SectionSearch'].reset()
    this.form.controls['Bonus'].reset()
    this.form.controls['ExtraSearch'].reset()
    this.form.controls['NewProductAdd'].reset()
    this.form.controls['NewProductAddKamot'].reset()
    this.form.controls['NewProductAddPrice'].reset()
    this.form.controls['NewProductAddHeara'].reset()

    this.AllProducts = []
    this.ProductCard = false
    this.SearchErrorPop = false
    this.onepush = true

    if (this.SearchProductInAllProducts === false) {


      this.AllProducts = this.AllProductsSearch

    } else {

      this.AllProducts = this.SaveSectionSearch
    }

    setTimeout(() => {
      document.getElementById('productsearch').focus()
      this.GeneralFunction()

    }, 100);
  }
  //==========================================================================================================================================================>
  public ScrollUp() {
    window.scrollTo(0, 0);
  }
  //==========================================================================================================================================================>
  public prevent(e) {
    e.preventDefault();
  }

  public FormReset() {
    this.form.controls['ItemPackInput'].reset()
    this.form.controls['Yehidot'].reset()
    this.form.controls['Arizot'].reset()
    this.form.controls['Bonus'].reset()
    this.form.controls['BonusArizot'].reset()
    this.form.controls['ChangePrice'].reset()
    this.form.controls['ChangeDiscount'].reset()
    this.form.controls['HearaForProduct'].reset()
    this.form.controls['SectionSearch'].reset()
    this.form.controls['Yehidot'].reset()
    this.form.controls['Arizot'].reset()
  }
  //==========================================================================================================================================================>
  public ExtraMlayClient = false
  public RefreshMlay() {

    this.virtualScroll.scrollToIndex(0);
    this.ExtraMlayClient = true
    this.showHideMenu(false)

    this.showHideSortBlock(false)

    this.FormReset()
    this._ss.RefreshMlayService().subscribe({
      next: res => {

        this.Mlayres = res
        this.Mlayres = this.Mlayres.recordset
        for (let x = 0; x < this.AllProductsSearch.length; x++) {
          for (let y = 0; y < this.Mlayres.length; y++) {
            if (this.Mlayres[y].it === this.AllProductsSearch[x].ProductId) {
              this.AllProductsSearch[x].Stock = this.Mlayres[y].mly
            }
          }
        }

        for (let x = 0; x < this.AllProducts.length; x++) {
          for (let y = 0; y < this.Mlayres.length; y++) {
            if (this.Mlayres[y].it === this.AllProducts[x].ProductId) {
              this.AllProducts[x].Stock = this.Mlayres[y].mly
            }
          }
        }

        this.MlayReg = false

        this.ExtraMlayClient = false

      }, error: err => {

        this.Mlayres = []

        for (let x = 0; x < this.AllProductsSearch.length; x++) {
          for (let y = 0; y < this.Mlayres.length; y++) {
            if (this.Mlayres[y].it === this.AllProductsSearch[x].ProductId) {
              this.AllProductsSearch[x].Stock = this.Mlayres[y].mly
            }
          }
        }

        for (let x = 0; x < this.AllProducts.length; x++) {
          for (let y = 0; y < this.Mlayres.length; y++) {
            if (this.Mlayres[y].it === this.AllProducts[x].ProductId) {
              this.AllProducts[x].Stock = this.Mlayres[y].mly
            }
          }
        }

        this.MlayReg = false

        this.ExtraMlayClient = false

      }
    }
    )
  }

  public MlayMinusPlus() {
    this.virtualScroll.scrollToIndex(0);
    this.ExtraInfoClient = true

    this.ProductCard = false
    this.SearchErrorPop = false
    // this.onepush = true
    this.showHideSortBlock(false)
    this.AllProducts = []
    this.SearchProductInAllProducts = false
    this.ChoosenSection = "כל המוצרים"

    this.FormReset()

    // Assign variable so sort can get closured value
    const mlayReg = this.MlayReg

    // Don't mutate original Array with .sort()
    this.AllProducts = [...this.AllProductsSearch].sort(function (a, b) {
      return mlayReg ? a.Stock - b.Stock : b.Stock - a.Stock
    });

    this.MlayReg = !this.MlayReg



    setTimeout(() => {
      // this.AllProducts = this.AllProductsSearch
      this.ExtraInfoClient = false
      this.GeneralFunction()
    }, 500);


    this.showHideSortPopup(false, 'remember')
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
  public InOrderProducts() {
    this.virtualScroll.scrollToIndex(0);
    window.scrollTo(0, 0);
    this.ProductCard = false
    this.SearchErrorPop = false
    this.SearchProductInAllProducts = true
    this.ChoosenSection = "מוצרים בסל"
    this.AllProducts = []
    this.SaveSectionSearch = []
    this.FormReset()

    this.LastBoughtOn = false

    for (let x = 0; x < this.AllOrder.length; x++) {
      for (let y = 0; y < this.AllProductsSearch.length; y++) {
        if (this.AllProductsSearch[y].ProductId === this.AllOrder[x].ProductId) {
          this.SaveSectionSearch.push(this.AllProductsSearch[y])
        }
      }

    }

    // this.SaveSectionSearch.sort(function (a, b) {
    //   return b.NumOfTimes - a.NumOfTimes;
    // });

    for (let x = 0; x < this.SaveSectionSearch.length; x++) {

      this.AllProducts.push(this.SaveSectionSearch[x])
      this.show[x] = false;
    }

    for (let x = 0; x < this.AllProducts.length; x++) {
      this.AllProducts[x].present.showContent = false

    }
    this.GeneralFunction()

    setTimeout(() => {
      if (this.AllProducts.length === 0) {
        this.SearchErrorPop = true
      }
    }, 200);

  }

  //==========================================================================================================================================================>

  preventPropagation(e: Event) {
    e.stopPropagation()
  }
  public InMivzaProducts() {
    this.virtualScroll.scrollToIndex(0);
    window.scrollTo(0, 0);
    this.ProductCard = false
    this.SearchErrorPop = false
    this.SearchProductInAllProducts = true
    this.ChoosenSection = "מוצרים במבצע"
    this.AllProducts = []
    this.SaveSectionSearch = []
    this.FormReset()

    this.LastBoughtOn = false

    for (let y = 0; y < this.AllProductsSearch.length; y++) {
      if (this.AllProductsSearch[y].RE.length > 1) {
        this.SaveSectionSearch.push(this.AllProductsSearch[y])
      }
    }

    // this.SaveSectionSearch.sort(function (a, b) {
    //   return b.NumOfTimes - a.NumOfTimes;
    // });

    for (let x = 0; x < this.SaveSectionSearch.length; x++) {

      this.AllProducts.push(this.SaveSectionSearch[x])
      this.show[x] = false;
    }

    for (let x = 0; x < this.AllProducts.length; x++) {
      this.AllProducts[x].present.showContent = false

    }
    this.GeneralFunction()

    setTimeout(() => {
      if (this.AllProducts.length === 0) {
        this.SearchErrorPop = true
      }
    }, 200);

  }
  //==========================================================================================================================================================>
  public ItemExtraClicked(ItemExtra1) {

    window.scrollTo(0, 0);
    this.ProductCard = false

    this.SearchErrorPop = false
    this.SearchProductInAllProducts = true
    this.ChoosenSection = ItemExtra1
    this.AllProducts = []
    this.SaveSectionSearch = []
    this.onepush = true

    this.form.reset()

    for (let x = 0; x < this.AllProductsSearch.length; x++) {
      if (this.AllProductsSearch[x].ItemExtra1 === ItemExtra1) {

        this.AllProducts.push(this.AllProductsSearch[x])
        this.show[x] = false;

      }
    }

    for (let x = 0; x < this.AllProductsSearch.length; x++) {
      if (this.AllProductsSearch[x].ItemExtra1 === ItemExtra1) {

        this.SaveSectionSearch.push(this.AllProductsSearch[x])

      }
    }

    for (let x = 0; x < this.AllProducts.length; x++) {
      this.AllProducts[x].present.showContent = false

    }


    this.GeneralFunction()

    setTimeout(() => {
      if (this.SaveSectionSearch.length === 0) {
        this.SearchErrorPop = true
      }
    }, 500);

  }

  //==========================================================================================================================================================>

  public ShowChosenMahlaka(GroupId, GroupName) {
    this.virtualScroll.scrollToIndex(0);
    if (this.HasMahlakotMain === 1) {

      this.FilterGroups(GroupId)
      this.HasMahlakotMain = 0
      this.form.controls['SectionSearch'].reset()

    } else {

      window.scrollTo(0, 0);
      this.ProductCard = false
      this.SearchErrorPop = false
      this.SearchProductInAllProducts = true
      this.ChoosenSection = GroupName
      this.AllProducts = []
      this.SaveSectionSearch = []
      this.SaveMahlakotShichim = []

      // this.Groups = []
      this.form.reset()
      this.onepush = true

      if (this.LastBoughtOn === false) {

        this.SaveSectionSearch = []

        for (let x = 0; x < this.AllProductsSearch.length; x++) {
          this.show[x] = false;
          if (this.AllProductsSearch[x].IGC === GroupId) {


            this.AllProducts.push(this.AllProductsSearch[x])

          }
        }

        for (let x = 0; x < this.AllProductsSearch.length; x++) {
          if (this.AllProductsSearch[x].IGC === GroupId) {

            this.SaveSectionSearch.push(this.AllProductsSearch[x])

          }
        }

      } else {

        for (let x = 0; x < this.AllProductsSearch.length; x++) {
          if (this.AllProductsSearch[x].NumOfTimes > 0) {
            this.SaveSectionSearch.push(this.AllProductsSearch[x])
          }
        }

        for (let x = 0; x < this.SaveSectionSearch.length; x++) {
          this.show[x] = false;
          if (this.SaveSectionSearch[x].IGC === GroupId) {
            this.SaveMahlakotShichim.push(this.SaveSectionSearch[x])

            this.AllProducts.push(this.SaveSectionSearch[x])
          }
        }

        this.SaveSectionSearch = this.SaveMahlakotShichim

      }

      // for(let x =0 ;x<this.GroupsSearch.length;x++){
      //       this.Groups.push(this.GroupsSearch[x])
      // }

      for (let x = 0; x < this.AllProducts.length; x++) {
        this.AllProducts[x].present.showContent = false

      }
      this.GeneralFunction()

      setTimeout(() => {
        if (this.GroupsSearch.length === 0) {
          this.SearchErrorPop = true
        }
      }, 500);

      setTimeout(() => {
        if (this.SaveSectionSearch.length === 0) {
          this.SearchErrorPop = true
        }
      }, 500);

    }

  }
  //==========================================================================================================================================================>


  public Shchichim(num) {

    this.virtualScroll.scrollToIndex(0);
    window.scrollTo(0, 0);
    this.ProductCard = false
    this.SearchErrorPop = false
    this.SearchProductInAllProducts = true
    this.ChoosenSection = "נקנו לאחרונה"
    this.AllProducts = []

    this.FormReset()

    this.LastBoughtOn = true

        if (num === 0) {

          this.SaveSectionSearch = []

          for (let x = 0; x < this.AllProductsSearch.length; x++) {
            if (this.AllProductsSearch[x].NumOfTimes > 0) {
              this.SaveSectionSearch.push(this.AllProductsSearch[x])
            }
          }

          this.SaveSectionSearch.sort(function (a, b) {
            return b.NumOfTimes - a.NumOfTimes;
          });

          this.AllProducts = this.SaveSectionSearch

          localStorage.setItem('SeeDateOrNumOfTimes', 'false')

          this.SearchProducts()

        }

    if (num === 1) {
      this.SaveSectionSearch = this.SaveSectionSearchOnlySpecPricessOrderByDate
      this.AllProducts = this.SaveSectionSearch

      localStorage.setItem('SeeDateOrNumOfTimes', 'true')

      this.SearchProducts()

    }

    if (num === 2) {
      this.AllProducts = this.SaveSectionSearch = [...this.SaveSectionSearchOnlySpecPricessOrderByDate].sort((a,b)=>new Intl.Collator('he').compare(a.Product_Name,b.Product_Name))

      this.SearchProducts()

      // this[arrayToSort].sort((a,b)=>new Intl.Collator('he').compare(b[valueToSortBy],a[valueToSortBy]));

    }

    if (this.HasMainGroup !== "1") {
      this.Groups = []
      for (let x = 0; x < this.GroupsSearch.length; x++) {
        let data = this.SaveSectionSearch.find(ob => ob.IGC === this.GroupsSearch[x].GroupId);
        if (data !== undefined) {
          this.Groups.push(this.GroupsSearch[x])
        }
      }
    }

    for (let x = 0; x < this.AllProducts.length; x++) {
      this.AllProducts[x].present.showContent = false

    }
    this.GeneralFunction()

    setTimeout(() => {
      if (this.AllProducts.length === 0) {
        this.SearchErrorPop = true
      }
    }, 200);


  }


  //==========================================================================================================================================================>

  public KolHamozarim() {
    this.virtualScroll.scrollToIndex(0);
    this.ProductCard = false
    this.SearchErrorPop = false
    this.onepush = true
    this.showHideSortBlock(false)

    this.SearchProductInAllProducts = false
    this.ChoosenSection = "כל המוצרים"
    this.AllProducts = []
    this.FormReset()

    this.LastBoughtOn = false

    this.AllProducts = this.AllProductsSearch

    for (let x = 0; x < this.AllProducts.length; x++) {
      this.AllProducts[x].present.showContent = false

    }

    this.SearchProducts()


    this.Groups = []
    for (let x = 0; x < this.GroupsSearch.length; x++) {
      this.Groups.push(this.GroupsSearch[x])
    }

    setTimeout(() => {
      this.GeneralFunction()
    }, 100);
  }
  //==========================================================================================================================================================>

  show: { [key: number]: boolean } = {};

  public indexClose = null

  openSelect(index: number, ProductId) {

    this.form.controls['ChangeDiscount'].reset()
    this.form.controls['ChangePrice'].reset()
    this.form.controls['Bonus'].reset()
    this.form.controls['HearaForProduct'].reset()

    this.show[index] = true;

    let data = this.AllOrder.find(ob => ob.ProductId === ProductId);

    if (data) {
      setTimeout(() => {
        document.getElementById("ChangePrice" + ProductId).setAttribute("placeholder", data.ChangePrice)
        document.getElementById("ChangeDiscount" + ProductId).setAttribute("placeholder", data.ChangeDiscount)
        document.getElementById("Bonusqty" + ProductId).setAttribute("placeholder", data.TeudaBonusQuantity)
        this.TotalR = data.ArizotPrice + data.YehidotPrice
        if (document.getElementById("RowPrice" + ProductId) !== null) {
          document.getElementById("RowPrice" + ProductId).innerHTML = new Intl.NumberFormat().format(this.TotalR)
        }

      }, 100);

    }

  }

  CloseopenSelect(index: number, ProductId) {

    this.form.controls['ChangeDiscount'].reset()
    this.form.controls['ChangePrice'].reset()
    this.form.controls['Bonus'].reset()
    this.form.controls['HearaForProduct'].reset()

    this.show[index] = false;

  }
  //==========================================================================================================================================================>
  public ShowMlay: { [key: number]: boolean } = {};

  public openSelectMlay(index: number) {

    if (this.ShowMlay[index] !== true) {
      this.ShowMlay[index] = true;
    } else {
      this.ShowMlay[index] = false;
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

  public GeneralFunction() {

    // console.log(this._ss.MivzaA)

    if (this._ss.DocType === null || this._ss.DocTypeName === null || this._ss.DocType === undefined || this._ss.DocTypeName === undefined) {
      alert("ארעה שגיאה בסוג התעודה,אנא צא למסך הלקוחות ונסה שנית")
      this.router.navigate(["clients"])
    } else {

      // console.clear()

      //MIVZA

      // for (const order of this.AllOrder) {
      // console.log({ AllOrder: this.AllOrder })
      // }

      for (let x = 0; x < this.AllOrder.length; x++) {


        if (this._ss.MivzaA !== null) {

          console.log("is MivzaA")

          for (let y = 0; y < this._ss.MivzaA.length; y++) {

            if (this._ss.MivzaA[y].ItemCode.toLowerCase() === this.AllOrder[x].ProductId && this._ss.MivzaA[y].Level === 1 && this.AllOrder[x].IfChangePriceOrDisc === 0) {

              if (this.AllOrder[x].TeudaQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaQuantity < this._ss.MivzaA[y].ToQty) {

                if (this._ss.OneClientInfo.HM === 1) {
                  this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet
                  // const from = Math.floor( (this.AllOrder[x].TeudaQuantity + this.AllOrder[x].TeudaPackQuantity * this.AllOrder[x].ItemPack)  / this._ss.MivzaA[y].BonusGet)
                  // this.AllOrder[x].TeudaBonusQuantity = Math.floor( (this.AllOrder[x].TeudaQuantity + this.AllOrder[x].TeudaPackQuantity * this.AllOrder[x].ItemPack)  / this._ss.MivzaA[y].FromQty) * this._ss.MivzaA[y].BonusGet
                }

                this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet

                localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

              }
              else if (this.AllOrder[x].TeudaPackQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaPackQuantity < this._ss.MivzaA[y].ToQty) {

                if (this._ss.OneClientInfo.HM === 1) {
                  this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet
                }
                this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet

                localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

              }
              else {
                if (this._ss.OneClientInfo.HM === 1) {
                  this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet
                }
                this.AllOrder[x].Price = this.AllOrder[x].PermPrice
                this.AllOrder[x].ChangePrice = this.AllOrder[x].PermPrice
                this.AllOrder[x].ChangeDiscount = 0

                localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
              }

            }
            if (this._ss.MivzaA[y].ItemCode.toLowerCase() === this.AllOrder[x].ProductId && this._ss.MivzaA[y].Level === 2 && this.AllOrder[x].IfChangePriceOrDisc === 0) {

              if (this.AllOrder[x].TeudaQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaQuantity < this._ss.MivzaA[y].ToQty) {

                if (this._ss.OneClientInfo.HM === 1) {
                  this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet
                }
                this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet

                localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

              }
              else if (this.AllOrder[x].TeudaPackQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaPackQuantity < this._ss.MivzaA[y].ToQty) {

                if (this._ss.OneClientInfo.HM === 1) {
                  this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet
                }
                this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet

                localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

              }

            }
            if (this._ss.MivzaA[y].ItemCode.toLowerCase() === this.AllOrder[x].ProductId && this._ss.MivzaA[y].Level === 3 && this.AllOrder[x].IfChangePriceOrDisc === 0) {

              if (this.AllOrder[x].TeudaQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaQuantity < this._ss.MivzaA[y].ToQty) {

                if (this._ss.OneClientInfo.HM === 1) {
                  this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet
                }
                this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet

                localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
              }
              else if (this.AllOrder[x].TeudaPackQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaPackQuantity < this._ss.MivzaA[y].ToQty) {

                if (this._ss.OneClientInfo.HM === 1) {
                  this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet
                }
                this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet

                localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

              }

            }
            if (this._ss.MivzaA[y].ItemCode.toLowerCase() === this.AllOrder[x].ProductId && this._ss.MivzaA[y].Level === 4 && this.AllOrder[x].IfChangePriceOrDisc === 0) {

              if (this.AllOrder[x].TeudaQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaQuantity < this._ss.MivzaA[y].ToQty) {

                if (this._ss.OneClientInfo.HM === 1) {
                  this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet
                }
                this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet

                localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
              }
              else if (this.AllOrder[x].TeudaPackQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaPackQuantity < this._ss.MivzaA[y].ToQty) {

                if (this._ss.OneClientInfo.HM === 1) {
                  this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet
                }
                this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet

                localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

              }

            }
            if (this._ss.MivzaA[y].ItemCode.toLowerCase() === this.AllOrder[x].ProductId && this._ss.MivzaA[y].Level === 5 && this.AllOrder[x].IfChangePriceOrDisc === 0) {

              if (this.AllOrder[x].TeudaQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaQuantity < this._ss.MivzaA[y].ToQty) {

                if (this._ss.OneClientInfo.HM === 1) {
                  this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet
                }
                this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet

                localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
              }
              else if (this.AllOrder[x].TeudaPackQuantity >= this._ss.MivzaA[y].FromQty && this.AllOrder[x].TeudaPackQuantity < this._ss.MivzaA[y].ToQty) {

                if (this._ss.OneClientInfo.HM === 1) {
                  this.AllOrder[x].TeudaBonusQuantity = this._ss.MivzaA[y].BonusGet
                }
                this.AllOrder[x].Price = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangePrice = this._ss.MivzaA[y].NetPriceGet
                this.AllOrder[x].ChangeDiscount = this._ss.MivzaA[y].DiscountGet

                localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

              }

            }
          }

        }
      }

      //MIVZA

      setTimeout(() => {
        this.TotalSumOAllOrder = 0
        if (this.AllOrder.length !== 0) {
          for (let x = 0; x < this.AllOrder.length; x++) {

            this.AllOrder[x].ArizotPrice = this.AllOrder[x].Price * (this.AllOrder[x].TeudaPackQuantity * this.AllOrder[x].ItemPack)
            this.AllOrder[x].YehidotPrice = this.AllOrder[x].Price * this.AllOrder[x].TeudaQuantity
            this.TotalSumOAllOrder += this.AllOrder[x].YehidotPrice
            this.TotalSumOAllOrder += this.AllOrder[x].ArizotPrice
            this.AllOrder[x].TeudaTotalRow = this.AllOrder[x].ArizotPrice + this.AllOrder[x].YehidotPrice

          }

          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

          setTimeout(() => {

            for (let x = 0; x < this.AllOrder.length; x++) {

              const productInOrder = this.AllProducts.find(ob => ob.ProductId === this.AllOrder[x].ProductId)

              if (productInOrder) {
                productInOrder.TeudaTotalRow = this.AllOrder[x].TeudaTotalRow
                productInOrder.TeudaQuantity = this.AllOrder[x].TeudaQuantity
                productInOrder.TeudaPackQuantity = this.AllOrder[x].TeudaPackQuantity
                productInOrder.TeudaBonusQuantity = this.AllOrder[x].TeudaBonusQuantity
                productInOrder.ChangePrice = this.AllOrder[x].ChangePrice
                productInOrder.ChangeDiscount = this.AllOrder[x].ChangeDiscount
                productInOrder.NetPrice = this.AllOrder[x].Price
                productInOrder.Heara = this.AllOrder[x].TeudaItemRemark
                if (this.AllOrder[x].PriceInInput !== undefined) {
                  productInOrder.Price = this.AllOrder[x].PriceInInput
                }

              }

              const productInPopup = this.testpop.find(ob => ob.ProductId === this.AllOrder[x].ProductId)

              if (productInPopup) {
                productInPopup.TeudaTotalRow = this.AllOrder[x].TeudaTotalRow
                productInPopup.TeudaQuantity = this.AllOrder[x].TeudaQuantity
                productInPopup.TeudaPackQuantity = this.AllOrder[x].TeudaPackQuantity
                productInPopup.TeudaBonusQuantity = this.AllOrder[x].TeudaBonusQuantity
                productInPopup.ChangePrice = this.AllOrder[x].ChangePrice
                productInPopup.ChangeDiscount = this.AllOrder[x].ChangeDiscount
                productInPopup.NetPrice = this.AllOrder[x].Price
                productInPopup.Heara = this.AllOrder[x].TeudaItemRemark
                if (this.AllOrder[x].PriceInInput !== undefined) {
                  productInPopup.Price = this.AllOrder[x].PriceInInput
                }

              }


            }

            // localStorage.setItem("AllProducts", compress(JSON.stringify(this.AllProducts)))
          }, 100);


        }

      }, 100);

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
  public DeleteTeudaProducts() {

    this.AreYouSureDeletePop = false

    localStorage.removeItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
    this.AllOrder = []
    for (let x = 0; x < this.AllProducts.length; x++) {
      this.AllProducts[x].TeudaTotalRow = 0
      this.AllProducts[x].TeudaQuantity = 0
      this.AllProducts[x].TeudaPackQuantity = 0
      this.AllProducts[x].TeudaBonusQuantity = 0
      this.AllProducts[x].ChangePrice = this.AllProducts[x].Price
      this.AllProducts[x].ChangeDiscount = this.AllProducts[x].discount
      this.AllProducts[x].NetPrice = this.AllProducts[x].NetPrice
      this.AllProducts[x].Heara = 'הוסף הערה...'
    }

    setTimeout(() => {
      this.KolHamozarim()
    }, 100);

  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  public Mehiron({ Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, ShowPrice: DocNetPrice, ItemPicName, BD, BP, BM, qt, BS }) {

    this.FormReset()

    if (BD === 1 && BP === 1) {

    } else {

      if (MinPrice > DocNetPrice && BM !== 0 && this._ss.CheckMinPrice !== 1) {

      } else {

        let data = this.AllOrder.find(ob => ob.ProductId === ProductId);

        if (data === undefined) {

          if ((BS === 1 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true)) && Stock <= 0) {

            this.StockAlert = true

          }

          if ((BS === 2 || BS === 4) && Stock <= 0) {

            this.StockAlert = true

          } else {

            this.AllOrder.push({
              Stock, ProductId, Product_Name, ItemPack, ItemPicName, BD, BP, BM, MinPrice, qt, BS, ItemBarcode,
              TeudaQuantity: 0,
              TeudaPackQuantity: 0,
              TeudaBonusQuantity: 0,
              YehidotPrice: 0,
              ArizotPrice: 0,
              TeudaItemRemark: "",
              TeudaRemark: "",
              ChangeDiscount: 0,
              Ptve: this._ss.VersionNumber,
              Duplicate: "false",
              DuplicateOrder: "false",
              IfChangePriceOrDisc: 1,
              ChangePrice: DocNetPrice,
              Price: DocNetPrice,
              PermPrice: Price,
              PriceInInput: DocNetPrice,
            })

            this.handleTeudaNum()
            this.handleTeudaCreateDate()

            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PKD = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].PKD
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].CPP = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].CPP

            /////

            this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price = DocNetPrice
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = DocNetPrice

            /////

            if (this.Mode === false) {
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "OFFLINE"
            }

            if (this.Mode === true) {
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "ONLINE"
            }


            localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

          }

        } else {

          if (DocNetPrice !== null) {
            if (DocNetPrice === 0 || DocNetPrice === "" || DocNetPrice === undefined) {
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 0
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = Price
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = Price

              /////

              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice
              this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice

              /////

              localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

            } else {
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 1
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = DocNetPrice
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = DocNetPrice
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0

              /////

              this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price = DocNetPrice
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = DocNetPrice

              /////

              localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

            }
          }

        }

        setTimeout(() => {
          if (DocNetPrice === null || DocNetPrice === undefined) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 0
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = 0
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = Price

            /////

            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice
            this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice

            /////

            localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
          }

        }, 200);

        setTimeout(() => {

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].YehidotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

          this.GeneralFunction()

        }, 250);

      }

    }

  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  public AddedSuccess = false
  public CloseAddedSuccess() {

    this.AddedSuccess = false
    this.form.controls['NewProductAdd'].reset()
    this.form.controls['NewProductAddPrice'].reset()
    this.form.controls['NewProductAddKamot'].reset()
    this.form.controls['NewProductAddHeara'].reset()
  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  public AddAhuz = 0
  public AddPrice = 0
  public AddArizot = 0
  public AddKamot = 0
  public PriceAhozTotal
  public HelpCantChangeAdd = 0

  public AddNewProduct(Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, NetPrice, ItemPicName, BD, BP, BM, qt, BS) {

    let range = { min: 1, max: 1000000 }
    let delta = range.max - range.min

    const rand = Math.round(range.min + Math.random() * delta)

    console.log(rand);


    if (this.form.controls['NewProductAddPriceAhuz'].value === null || this.form.controls['NewProductAddPriceAhuz'].value.length === 0 || this.form.controls['NewProductAddPriceAhuz'].value === '') {
      this.AddAhuz = 0
    } else {
      this.AddAhuz = this.form.controls['NewProductAddPriceAhuz'].value
    }

    if (this.form.controls['NewProductAddArizot'].value === null || this.form.controls['NewProductAddArizot'].value.length === 0 || this.form.controls['NewProductAddArizot'].value === '') {
      this.AddArizot = 0
    } else {
      this.AddArizot = this.form.controls['NewProductAddArizot'].value
    }

    if (this.form.controls['NewProductAddPrice'].value === null || this.form.controls['NewProductAddPrice'].value.length === 0 || this.form.controls['NewProductAddPrice'].value === '') {
      this.AddPrice = Price
    } else {
      this.AddPrice = this.form.controls['NewProductAddPrice'].value
    }

    if (this.form.controls['NewProductAddKamot'].value === null || this.form.controls['NewProductAddKamot'].value.length === 0 || this.form.controls['NewProductAddKamot'].value === '') {
      this.AddKamot = 0
    } else {
      this.AddKamot = this.form.controls['NewProductAddKamot'].value
    }



    setTimeout(() => {
      this.PriceAhozTotal = this.AddPrice * this.AddAhuz
      this.PriceAhozTotal /= 100
      this.HelpCantChangeAdd = this.AddPrice - this.PriceAhozTotal

      if (this.form.controls['NewProductAdd'].value !== null && this.form.controls['NewProductAdd'].value !== '' && this.form.controls['NewProductAdd'].value.length > 0) {
        var name = this.form.controls['NewProductAdd'].value
      } else {
        var name = Product_Name
      }

      var number = JSON.stringify(rand) + '12345'

      this.AllOrder.push({
        Stock: Stock,
        ProductId: number,
        Product_Name: name,
        Price: this.HelpCantChangeAdd,
        PermPrice: Price,
        ItemPack: ItemPack,
        TeudaQuantity: this.AddKamot,
        TeudaPackQuantity: this.AddArizot,
        TeudaBonusQuantity: 0,
        YehidotPrice: this.HelpCantChangeAdd * this.AddKamot,
        ArizotPrice: this.AddArizot * (ItemPack * this.HelpCantChangeAdd),
        ItemBarcode: ItemBarcode,
        TeudaItemRemark: this.form.controls['NewProductAddHeara'].value,
        TeudaRemark: "",
        ChangePrice: this.HelpCantChangeAdd,
        ChangeDiscount: this.AddAhuz,
        ItemPicName: ItemPicName,
        BD: BD,
        BP: BP,
        BM: BM,
        MinPrice: MinPrice,
        qt: qt,
        BS: BS,
        Ptve: this._ss.VersionNumber,
        Duplicate: ProductId,
        DuplicateOrder: "false",
        IfChangePriceOrDisc: 0,
        PriceInInput: this.form.controls['NewProductAddPrice'].value,

      })

      this.handleTeudaNum()
      this.handleTeudaCreateDate()

      // Stock:Stock,
      // ProductId:ProductId,
      // Product_Name:Product_Name,
      // Price:DocNetPrice,
      // PermPrice:Price,
      // ItemPack:ItemPack,
      // TeudaQuantity:0,
      // TeudaPackQuantity:0,
      // TeudaBonusQuantity:0,
      // YehidotPrice:0,
      // ArizotPrice:0,
      // ItemBarcode:ItemBarcode,
      // TeudaItemRemark:"",
      // TeudaRemark:"",
      // ChangePrice:DocNetPrice,
      // ChangeDiscount:0,
      // ItemPicName:ItemPicName,
      // BD:BD,
      // BP:BP,
      // BM:BM,
      // MinPrice:MinPrice,
      // qt:qt,
      // BS:BS,
      // Ptve:this._ss.VersionNumber,
      // Duplicate:"false",
      // DuplicateOrder:"false",
      // IfChangePriceOrDisc:1,
      // PriceInInput:DocNetPrice,


      setTimeout(() => {
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === number))].PKD = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].PKD
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === number))].CPP = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].CPP
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === number))].PriceInInput = this.HelpCantChangeAdd
      }, 500);

      if (this.Mode === false) {
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === number))].StatusInsertItem = "OFFLINE"
      }

      if (this.Mode === true) {
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === number))].StatusInsertItem = "ONLINE"
      }
      this.AddedSuccess = true
      localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

      this.GeneralFunction()
      this.showHideAddPopup(false)

    }, 200);

  }


  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  public ChangePriceClickLastPriceFunctionMinPrice(Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, DocNetPrice, NetPrice, ItemPicName, BD, BP, BM, qt, BS) {

    if (BD === 1 && BP === 1) {

    } else {

      this.FormReset()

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

          this.AllOrder.push({
            Stock: Stock,
            ProductId: ProductId,
            Product_Name: Product_Name,
            Price: MinPrice,
            PermPrice: Price,
            ItemPack: ItemPack,
            TeudaQuantity: 0,
            TeudaPackQuantity: 0,
            TeudaBonusQuantity: 0,
            YehidotPrice: 0,
            ArizotPrice: 0,
            ItemBarcode: ItemBarcode,
            TeudaItemRemark: "",
            TeudaRemark: "",
            ChangePrice: MinPrice,
            ChangeDiscount: 0,
            ItemPicName: ItemPicName,
            BD: BD,
            BP: BP,
            BM: BM,
            MinPrice: MinPrice,
            qt: qt,
            BS: BS,
            Ptve: this._ss.VersionNumber,
            Duplicate: "false",
            DuplicateOrder: "false",
            IfChangePriceOrDisc: 1,
            PriceInInput: MinPrice,
          })

          this.handleTeudaNum()
          this.handleTeudaCreateDate()

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PKD = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].PKD
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].CPP = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].CPP

          /////

          this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price = MinPrice
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = MinPrice

          /////

          if (this.Mode === false) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "OFFLINE"
          }

          if (this.Mode === true) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "ONLINE"
          }



          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        }

      } else {

        if (MinPrice !== null) {
          if (MinPrice === 0 || MinPrice === "" || MinPrice === undefined) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 0
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = Price
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = Price

            /////

            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice
            this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice

            /////

            localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

          } else {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 1
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = MinPrice
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = MinPrice
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0

            /////

            this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price = MinPrice
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = MinPrice

            /////

            localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

          }
        }

      }

      setTimeout(() => {
        if (MinPrice === null || MinPrice === undefined) {
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 0
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = 0
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = Price
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0

          /////

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice
          this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice

          /////

          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
        }

      }, 200);

      setTimeout(() => {

        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price

        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].YehidotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        this.GeneralFunction()

      }, 250);
    }
  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  public LastAmount(Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, NetPrice, ItemPicName, BD, BP, docquantity, BM, qt, BS) {

    if (qt === 0 || qt === 3) {

      let data = this.AllOrder.find(ob => ob.ProductId === ProductId);
      if (data === undefined) {

        if (BS === 1 && Stock < docquantity) {

          this.StockAlert = true

        }

        if (BS === 3 && Stock < docquantity && this._ss.BlockMlayParam3 === true) {

          this.StockAlert = true

        }

        if (BS === 5 && Stock < docquantity) {

          this.StockAlert = true

        }

        if (BS === 2 && Stock < docquantity) {

          this.StockAlert = true

        } else if (BS === 4 && Stock < docquantity) {

          this.StockAlert = true

        } else {

          this.AllOrder.push({
            Stock: Stock,
            ProductId: ProductId,
            Product_Name: Product_Name,
            Price: Price,
            PermPrice: Price,
            ItemPack: ItemPack,
            TeudaQuantity: docquantity,
            TeudaPackQuantity: 0,
            TeudaBonusQuantity: 0,
            TeudaBonusPackQuantity: 0,
            YehidotPrice: Price * docquantity,
            ArizotPrice: 0,
            ItemBarcode: ItemBarcode,
            TeudaItemRemark: "",
            TeudaRemark: "",
            ChangePrice: 0,
            ChangeDiscount: 0,
            ItemPicName: ItemPicName,
            BD: BD,
            BP: BP,
            BM: BM,
            MinPrice: MinPrice,
            qt: qt,
            BS: BS,
            Ptve: this._ss.VersionNumber,
            Duplicate: "false",
            DuplicateOrder: "false",
            IfChangePriceOrDisc: 0,
            PriceInInput: Price,

          })

          this.handleTeudaNum()
          this.handleTeudaCreateDate()

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PKD = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].PKD
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].CPP = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].CPP

          if (this.Mode === false) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "OFFLINE"
          }

          if (this.Mode === true) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "ONLINE"
          }

          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        }

      } else {

        if (BS === 1 && Stock < docquantity) {
          this.StockAlert = true
        } else {
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity = docquantity
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].YehidotPrice = docquantity * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
        }

      }

      if (docquantity === null) {
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity = 0
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].YehidotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

      }

      if (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity === 0 && this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity === 0) {
        this.AllOrder.splice(this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId)), 1);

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
          this.TotalSumOAllOrder = 0
        }
      }

      this.GeneralFunction()


    }

  }
  //==========================================================================================================================================================>

  public MinAlertChangePrice = false
  public ShowDisAhuz = 0

  public ChangePriceFunction(ShowPrice, Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, NetPrice, ItemPicName, BD, BP, BM, qt, BS) {
    this.form.controls['ChangeDiscount'].reset()

    if (Price !== 0) {
      this.dis = 1 - (this.form.controls['ChangePrice'].value / ShowPrice)
      this.ShowDisAhuz = this.dis * 100
      this.dis = this.dis * 100
    } else {
      this.dis = 0
    }

    console.log(this.dis);

    let data = this.AllOrder.find(ob => ob.ProductId === ProductId);

    if (MinPrice > this.form.controls['ChangePrice'].value && (BM === 1 || BM === 3) && this.form.controls['ChangePrice'].value && this._ss.CheckMinPrice !== 1) {

      this.MinAlertChangePrice = true
      if (document.getElementById("ChangePrice" + ProductId) !== null) {
        document.getElementById("ChangePrice" + ProductId).style.borderColor = "red"
      }

    } else {

      this.MinAlertChangePrice = false
      this.MinAlertChangeDiscount = false

      if (document.getElementById("ChangePrice" + ProductId) !== null) {
        document.getElementById("ChangePrice" + ProductId).style.borderColor = "#38D88B"
      }
      if (document.getElementById("ChangeDiscount" + ProductId) !== null) {
        document.getElementById("ChangeDiscount" + ProductId).style.borderColor = "#38D88B"
      }

      if (MinPrice > this.form.controls['ChangePrice'].value && (BM === 2 || BM === 4)) {
        this.MinAlertChangePrice = true
        if (document.getElementById("ChangePrice" + ProductId) !== null) {
          document.getElementById("ChangePrice" + ProductId).style.borderColor = "red"
        }
      }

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

          this.AllOrder.push({
            Stock: Stock,
            ProductId: ProductId,
            Product_Name: Product_Name,
            Price: this.form.controls['ChangePrice'].value,
            PermPrice: Price,
            ItemPack: ItemPack,
            TeudaQuantity: 0,
            TeudaPackQuantity: 0,
            TeudaBonusQuantity: 0,
            YehidotPrice: 0,
            ArizotPrice: 0,
            ItemBarcode: ItemBarcode,
            TeudaItemRemark: "",
            TeudaRemark: "",
            ChangePrice: this.form.controls['ChangePrice'].value,
            ChangeDiscount: this.dis,
            ItemPicName: ItemPicName,
            BD: BD,
            BP: BP,
            BM: BM,
            MinPrice: MinPrice,
            qt: qt,
            BS: BS,
            Ptve: this._ss.VersionNumber,
            Duplicate: "false",
            DuplicateOrder: "false",
            IfChangePriceOrDisc: 1,
            PriceInInput: this.form.controls['ChangePrice'].value,
          })

          this.handleTeudaNum()
          this.handleTeudaCreateDate()

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PKD = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].PKD
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].CPP = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].CPP

          /////

          this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price = this.form.controls['ChangePrice'].value
          if (this._ss.CustomerInformation.CustChange1 === '1') {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = this.dis
          } else {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0
          }
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = this.form.controls['ChangePrice'].value

          /////

          if (this.Mode === false) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "OFFLINE"
          }

          if (this.Mode === true) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "ONLINE"
          }

          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        }


      } else {

        if (this.form.controls['ChangePrice'].value !== null) {
          if (this.form.controls['ChangePrice'].value.length === 0 || this.form.controls['ChangePrice'].value === 0 || this.form.controls['ChangePrice'].value === "" || this.form.controls['ChangePrice'].value === undefined || this.form.controls['ChangePrice'].value === "") {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 0
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = Price
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = Price

            /////

            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice
            this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice

            /////

            localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

          } else {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 1
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = this.form.controls['ChangePrice'].value
            if (this._ss.CustomerInformation.CustChange1 === '1') {
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = this.dis
            } else {
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0
            }

            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = this.form.controls['ChangePrice'].value

            /////

            this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price = this.form.controls['ChangePrice'].value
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

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice
          this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice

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


  }
  //==========================================================================================================================================================>
  public MinAlertChangeDiscount = false
  public ChangeDiscountFunction(Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, NetPrice, ItemPicName, BD, BP, BM, qt, BS) {
    this.form.controls['ChangePrice'].reset()
    this.PriceAhoz = Price * this.form.controls['ChangeDiscount'].value
    this.PriceAhoz /= 100
    this.HelpCantChange = Price - this.PriceAhoz
    this.dis = this.HelpCantChange

    if (MinPrice > this.HelpCantChange && BM === 1 && this._ss.CheckMinPrice !== 1) {

      this.MinAlertChangeDiscount = true
      if (document.getElementById("ChangeDiscount" + ProductId) !== null) {
        document.getElementById("ChangeDiscount" + ProductId).style.borderColor = "red"
      }

    } else if (MinPrice > this.HelpCantChange && BM === 3 && this._ss.CheckMinPrice !== 1) {
      this.MinAlertChangePrice = true
      if (document.getElementById("ChangePrice" + ProductId) !== null) {
        document.getElementById("ChangePrice" + ProductId).style.borderColor = "red"
      }

    } else {

      this.MinAlertChangeDiscount = false
      this.MinAlertChangePrice = false

      if (document.getElementById("ChangeDiscount" + ProductId) !== null) {
        document.getElementById("ChangeDiscount" + ProductId).style.borderColor = "#38D88B"
      }
      if (document.getElementById("ChangePrice" + ProductId) !== null) {
        document.getElementById("ChangePrice" + ProductId).style.borderColor = "#38D88B"
      }

      if (MinPrice > this.HelpCantChange && (BM === 2 || BM === 4)) {
        this.MinAlertChangePrice = true
        if (document.getElementById("ChangePrice" + ProductId) !== null) {
          document.getElementById("ChangePrice" + ProductId).style.borderColor = "red"
        }
      }

      let data = this.AllOrder.find(ob => ob.ProductId === ProductId);


      if (!data) {

        if ((BS === 1 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true)) && Stock <= 0) {

          this.StockAlert = true

        }

        if ((BS === 2 || BS === 4) && Stock <= 0) {

          this.StockAlert = true

        } else {

          // const product = this.AllProducts.find(ob => ob.ProductId === ProductId)

          // if (product) {
          //   product.ChangeDiscount = product.discount = this.form.controls['ChangeDiscount'].value
          //   product.NetPrice = Price - this.PriceAhoz

          //   product.Price = Price - this.PriceAhoz
          // }

          this.AllOrder.push({
            Stock: Stock,
            ProductId: ProductId,
            Product_Name: Product_Name,
            Price: Price - this.PriceAhoz,
            PermPrice: Price,
            ItemPack: ItemPack,
            TeudaQuantity: 0,
            TeudaPackQuantity: 0,
            TeudaBonusQuantity: 0,
            YehidotPrice: 0,
            ArizotPrice: 0,
            ItemBarcode: ItemBarcode,
            TeudaItemRemark: "",
            TeudaRemark: "",
            ChangePrice: Price - this.PriceAhoz,
            ChangeDiscount: this.form.controls['ChangeDiscount'].value,
            ItemPicName: ItemPicName,
            BD: BD,
            BP: BP,
            BM: BM,
            MinPrice: MinPrice,
            qt: qt,
            BS: BS,
            Ptve: this._ss.VersionNumber,
            Duplicate: "false",
            DuplicateOrder: "false",
            IfChangePriceOrDisc: 2,
            PriceInInput: Price,
          })

          this.handleTeudaNum()
          this.handleTeudaCreateDate()

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PKD = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].PKD
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].CPP = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].CPP

          if (this.Mode === false) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "OFFLINE"
          }

          if (this.Mode === true) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "ONLINE"
          }


          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))


        }

      } else {

        if (this.form.controls['ChangeDiscount'].value !== null) {
          if (this.form.controls['ChangeDiscount'].value.length === 0 || this.form.controls['ChangeDiscount'].value === 0 || this.form.controls['ChangeDiscount'].value === "" || this.form.controls['ChangeDiscount'].value === undefined || this.form.controls['ChangeDiscount'].value === " ") {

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
        if (this.form.controls['ChangeDiscount'].value === null || this.form.controls['ChangeDiscount'].value === 0) {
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

  public ChangePriceClickLastPriceFunction(Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, DocNetPrice, NetPrice, ItemPicName, BD, BP, BM, qt, BS) {

    this.FormReset()

    if (BD === 1 && BP === 1) {

    } else {

      if (MinPrice > DocNetPrice && BM !== 0 && this._ss.CheckMinPrice !== 1) {

      } else {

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

            this.AllOrder.push({
              Stock: Stock,
              ProductId: ProductId,
              Product_Name: Product_Name,
              Price: DocNetPrice,
              PermPrice: Price,
              ItemPack: ItemPack,
              TeudaQuantity: 0,
              TeudaPackQuantity: 0,
              TeudaBonusQuantity: 0,
              YehidotPrice: 0,
              ArizotPrice: 0,
              ItemBarcode: ItemBarcode,
              TeudaItemRemark: "",
              TeudaRemark: "",
              ChangePrice: DocNetPrice,
              ChangeDiscount: 0,
              ItemPicName: ItemPicName,
              BD: BD,
              BP: BP,
              BM: BM,
              MinPrice: MinPrice,
              qt: qt,
              BS: BS,
              Ptve: this._ss.VersionNumber,
              Duplicate: "false",
              DuplicateOrder: "false",
              IfChangePriceOrDisc: 1,
              PriceInInput: Price,
            })

            this.handleTeudaNum()
            this.handleTeudaCreateDate()

            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PKD = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].PKD
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].CPP = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].CPP

            /////

            this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price = DocNetPrice
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = DocNetPrice

            /////

            if (this.Mode === false) {
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "OFFLINE"
            }

            if (this.Mode === true) {
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "ONLINE"
            }


            localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

          }

        } else {

          if (DocNetPrice !== null) {
            if (DocNetPrice === 0 || DocNetPrice === "" || DocNetPrice === undefined) {
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 0
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = Price
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = Price

              /////

              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice
              this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice

              /////

              localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

            } else {
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 1
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = DocNetPrice
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = DocNetPrice
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0

              /////

              this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price = DocNetPrice
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangeDiscount = 0
              this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = DocNetPrice

              /////

              localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

            }
          }

        }

        setTimeout(() => {
          if (DocNetPrice === null || DocNetPrice === undefined) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].IfChangePriceOrDisc = 0
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ChangePrice = 0
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = Price

            /////

            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PriceInInput = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice
            this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ShowPrice

            /////

            localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
          }

        }, 200);

        setTimeout(() => {

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].YehidotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

          this.GeneralFunction()

        }, 250);

      }

    }

  }
  //==========================================================================================================================================================>
  public HearaProduct(Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, NetPrice, ItemPicName, BD, BP, BM, qt, BS) {

    let data = this.AllOrder.find(ob => ob.ProductId === ProductId);

    if (data === undefined) {

      if ((BS === 1 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true)) && Stock <= 0) {

        this.StockAlert = true

      }

      if ((BS === 2 || BS === 4) && Stock <= 0) {

        this.StockAlert = true

      } else {

        this.AllOrder.push({
          Stock, ProductId, Product_Name, Price, ItemPicName, BD, BP, BM, MinPrice, qt, BS, ItemPack,
          TeudaQuantity: 0,
          TeudaPackQuantity: 0,
          TeudaBonusQuantity: 0,
          YehidotPrice: 0,
          ArizotPrice: 0,
          ItemBarcode: ItemBarcode,
          TeudaItemRemark: this.form.controls['HearaForProduct'].value,
          TeudaRemark: "",
          ChangePrice: 0,
          ChangeDiscount: 0,
          Ptve: this._ss.VersionNumber,
          Duplicate: "false",
          DuplicateOrder: "false",
          IfChangePriceOrDisc: 0,
          PermPrice: Price,
          PriceInInput: Price,
        })

        this.handleTeudaNum()
        this.handleTeudaCreateDate()

        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PKD = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].PKD
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].CPP = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].CPP

        if (this.Mode === false) {
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "OFFLINE"
        }

        if (this.Mode === true) {
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "ONLINE"
        }


        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))


      }


    } else {

      if (this.form.controls['HearaForProduct'].value !== null) {
        if (this.form.controls['HearaForProduct'].value.length === 0) {

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaItemRemark = "אין הערה"
          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        } else {

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaItemRemark = this.form.controls['HearaForProduct'].value
          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        }
      }

    }

    setTimeout(() => {
      this.GeneralFunction()
    }, 200);

  }
  //==========================================================================================================================================================>
  public Bonus(Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, NetPrice, ItemPicName, BD, BP, BM, qt, BS) {

    let data = this.AllOrder.find(ob => ob.ProductId === ProductId);

    if (data === undefined) {

      if ((BS === 1 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true)) && Stock <= 0) {

        this.StockAlert = true

      }

      if ((BS === 2 || BS === 4) && Stock <= 0) {

        this.StockAlert = true

      } else {
        this.AllOrder.push({
          Stock, ProductId, Product_Name, Price, ItemPack, ItemPicName, BD, BP, BM, MinPrice, qt, BS, ItemBarcode,
          TeudaQuantity: 0,
          TeudaPackQuantity: 0,
          TeudaBonusPackQuantity: 0,
          YehidotPrice: 0,
          ArizotPrice: 0,
          ChangePrice: 0,
          ChangeDiscount: 0,
          IfChangePriceOrDisc: 0,
          TeudaRemark: "",
          Duplicate: "false",
          TeudaItemRemark: "",
          DuplicateOrder: "false",
          TeudaBonusQuantity: this.form.controls['Bonus'].value,
          Ptve: this._ss.VersionNumber,
          PermPrice: Price,
          PriceInInput: Price,
        })

        this.handleTeudaNum()
        this.handleTeudaCreateDate()

        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PKD = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].PKD
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].CPP = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].CPP

        if (this.Mode === false) {
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "OFFLINE"
        }

        if (this.Mode === true) {
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "ONLINE"
        }


        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
      }

    } else {

      if (this.form.controls['Bonus'].value !== null) {
        if (this.form.controls['Bonus'].value.length === 0) {

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaBonusQuantity = 0
          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        } else {

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaBonusQuantity = this.form.controls['Bonus'].value
          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        }
      }

    }

    if (this.form.controls['Bonus'].value === null) {

      this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaBonusQuantity = 0
      localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

    }

    setTimeout(() => {
      this.GeneralFunction()

    }, 100);

  }
  //==========================================================================================================================================================>
  public YehidotPlus(product) {

    console.log(product)

    const { Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, ItemPicName, BD, BP, BM, qt, BS, ChangeDiscount } = product

    if (qt === 1 || qt === 2) {

    } else {

      const arizotInput = this.form.controls['Arizot']
      const yehidotInput = this.form.controls['Yehidot']

      yehidotInput.reset()
      arizotInput.reset()

      let data = this.AllOrder.find(ob => ob.ProductId === ProductId);

      if (!data) {


        // TODO does this logic need to be separated from other one?
        if ((BS === 1 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true)) && Stock <= 0) {

          this.StockAlert = true

        }

        if ((BS === 2 || BS === 4) && Stock <= 0) {

          this.StockAlert = true

        } else {
          this.AllOrder.push({
            Stock, ProductId, Product_Name, Price, ItemBarcode, ItemPack, ItemPicName, BD, BP, BM, MinPrice, qt, BS,
            ArizotPrice: 0,
            ChangePrice: 0,
            TeudaQuantity: 1,
            ChangeDiscount: 0,
            TeudaPackQuantity: 0,
            TeudaBonusQuantity: 0,
            IfChangePriceOrDisc: 0,
            TeudaBonusPackQuantity: 0,
            TeudaRemark: "",
            Duplicate: "false",
            TeudaItemRemark: "",
            DuplicateOrder: "false",
            Ptve: this._ss.VersionNumber,
            YehidotPrice: Price,
            PriceInInput: Price,
            PermPrice: Price,
          })

          this.handleTeudaNum()
          this.handleTeudaCreateDate()

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PKD = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].PKD
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].CPP = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].CPP

          if (this.Mode === false) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "OFFLINE"
          }

          if (this.Mode === true) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "ONLINE"
          }


          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
        }


      } else {

        let check = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack + this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity

        if (BS === 1 && Stock === check) {
          this.StockAlert = true
          yehidotInput.reset()
          arizotInput.reset()
        } else {
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity += 1
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].YehidotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price

          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        }


      }

      this.GeneralFunction()

    }



  }
  //==========================================================================================================================================================>
  public YehidotMinus(product) {
    console.log(this.AllProducts)

    const { ProductId, qt, BD } = product

    console.log(product)

    if (qt === 1 || qt === 2) {

    } else {

      this.form.controls['Yehidot'].reset()
      this.form.controls['Arizot'].reset()

      let productInExistingOrder = this.AllOrder.find(ob => ob.ProductId === ProductId);

      if (productInExistingOrder?.TeudaQuantity > 0) {

        productInExistingOrder.TeudaQuantity -= 1
        productInExistingOrder.YehidotPrice = productInExistingOrder.TeudaQuantity * productInExistingOrder.Price

        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        if (productInExistingOrder.TeudaQuantity === 0
          && productInExistingOrder.TeudaPackQuantity === 0) {
          if (this._ss.CustomerInformation.CustChange6 == '1' && productInExistingOrder.TeudaBonusQuantity > 0) {

          } else {


            const productInAllProducts = this.AllProducts.find(ob => ob.ProductId === ProductId);

            if (productInAllProducts) {

              const product = productInAllProducts

              product.TeudaTotalRow = 0
              product.TeudaQuantity = 0
              product.TeudaPackQuantity = 0
              product.TeudaBonusQuantity = 0
              product.ChangePrice = product.NetPrice
              product.ChangeDiscount = product.discount
              // product.NetPrice = product.Price

            }

            const productInPopup = this.testpop.find(ob => ob.ProductId === ProductId);

            if (productInPopup) {

              const product = productInPopup

              product.TeudaTotalRow = 0
              product.TeudaQuantity = 0
              product.TeudaPackQuantity = 0
              product.TeudaBonusQuantity = 0
              product.ChangePrice = product.NetPrice
              product.ChangeDiscount = product.discount
              // product.NetPrice = product.Price

            }


            this.AllOrder.splice(this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId)), 1);

            const lsIdentifier = "" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company

            localStorage.setItem("AllOrder" + lsIdentifier, JSON.stringify(this.AllOrder))

            if (this.AllOrder.length === 0) {

              localStorage.removeItem("AllOrder" + lsIdentifier)

              const localStorageArrToCheck = ["HearaNewOrder", "HearaNewOrder1", "HearaNewOrder2", "HearaNewOrder3", "HearaNewOrder4", "SupplyDateTeuda"]

              for (const string of localStorageArrToCheck) {

                localStorage.removeItem(string + lsIdentifier)

              }

              this.TotalSumOAllOrder = 0
              this.FormReset()
            }
          }
        }

        setTimeout(() => {
          this.GeneralFunction()
        }, 100);


      }

    }


  }
  //==========================================================================================================================================================>
  public ArizotPlus({ Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, ItemPicName, BD, BP, BM, qt, BS }) {

    const arizotInput = this.form.controls['Arizot']
    const yehidotInput = this.form.controls['Yehidot']

    if (qt === 1 || qt === 3) {

    } else {

      yehidotInput.reset()
      arizotInput.reset()

      let data = this.AllOrder.find(ob => ob.ProductId === ProductId);

      if (data === undefined) {

        if ((BS === 2 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true)) && Stock < ItemPack) {

          this.StockAlert = true
          yehidotInput.reset()
          arizotInput.reset()
        }

        if ((BS === 1 || BS === 4) && Stock < ItemPack) {

          this.StockAlert = true
          yehidotInput.reset()
          arizotInput.reset()
        } else {
          this.AllOrder.push({
            Stock, ProductId, Product_Name, Price, ItemBarcode, ItemPack, ItemPicName, BD, BP, BM, MinPrice, qt, BS,
            TeudaQuantity: 0,
            TeudaPackQuantity: 1,
            TeudaBonusQuantity: 0,
            TeudaBonusPackQuantity: 0,
            YehidotPrice: 0,
            ChangePrice: 0,
            ChangeDiscount: 0,
            IfChangePriceOrDisc: 0,
            ArizotPrice: Price * ItemPack,
            TeudaItemRemark: "",
            TeudaRemark: "",
            Ptve: this._ss.VersionNumber,
            Duplicate: "false",
            DuplicateOrder: "false",
            PermPrice: Price,
            PriceInInput: Price,
          })

          this.handleTeudaNum()
          this.handleTeudaCreateDate()

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PKD = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].PKD
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].CPP = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].CPP

          if (this.Mode === false) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "OFFLINE"
          }

          if (this.Mode === true) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "ONLINE"
          }


          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        }

      } else {

        let check = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack + this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity + ItemPack

        if (BS === 1 && Stock < check) {

          this.StockAlert = true
          yehidotInput.reset()
          arizotInput.reset()
        } else {
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity += 1
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        }

      }

      this.GeneralFunction()

    }



  }
  //==========================================================================================================================================================>
  public ArizotMinus({ ProductId, ItemPack, qt, BD }) {



    if (qt === 1 || qt === 3) {

    } else {

      this.form.controls['Yehidot'].reset()
      this.form.controls['Arizot'].reset()

      let data = this.AllOrder.find(ob => ob.ProductId === ProductId);

      if (data !== undefined) {

        if (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity !== 0) {

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity -= 1
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

          if (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity === 0 && this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity === 0) {

            const product = this.AllProducts.find(ob => ob.ProductId === ProductId);
            if (product) {
              product.TeudaTotalRow = 0
              product.TeudaQuantity = 0
              product.TeudaPackQuantity = 0



              product.TeudaBonusQuantity = 0
              product.ChangePrice = product.NetPrice
              product.ChangeDiscount = product.discount
              // product.NetPrice = product.Price


            }

            const productInPopup = this.testpop.find(ob => ob.ProductId === ProductId);

            if (productInPopup) {

              const product = productInPopup
              product.TeudaTotalRow = 0
              product.TeudaQuantity = 0
              product.TeudaPackQuantity = 0



              product.TeudaBonusQuantity = 0
              product.ChangePrice = product.NetPrice
              product.ChangeDiscount = product.discount
              // product.NetPrice = product.Price



            }

            this.AllOrder.splice(this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId)), 1);

            const lsIdentifier = "" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company

            localStorage.setItem("AllOrder" + lsIdentifier, JSON.stringify(this.AllOrder))

            if (this.AllOrder.length === 0) {

              localStorage.removeItem("AllOrder" + lsIdentifier)

              const localStorageArrToCheck = ["HearaNewOrder", "HearaNewOrder1", "HearaNewOrder2", "HearaNewOrder3", "HearaNewOrder4", "SupplyDateTeuda"]

              for (const string of localStorageArrToCheck) {

                if (localStorage.getItem(string + lsIdentifier) !== null) {
                  localStorage.removeItem(string + lsIdentifier)
                }

              }

              this.TotalSumOAllOrder = 0
            }

            // localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
            // if (this.AllOrder.length === 0) {
            //   localStorage.removeItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            //   if (localStorage.getItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
            //     localStorage.removeItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            //   }
            //   if (localStorage.getItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
            //     localStorage.removeItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            //   }
            //   if (localStorage.getItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
            //     localStorage.removeItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            //   }
            //   if (localStorage.getItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
            //     localStorage.removeItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            //   }
            //   if (localStorage.getItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
            //     localStorage.removeItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            //   }
            //   if (localStorage.getItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
            //     localStorage.removeItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
            //   }
            //   this.TotalSumOAllOrder = 0
            // }
          }

          setTimeout(() => {
            this.GeneralFunction()
          }, 100);
        }
      }

    }


  }
  //==========================================================================================================================================================>

  public YehidotInput({ Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, ItemPicName, BD, BP, BM, qt, BS }) {

    if (qt === 1 && qt === 2) {

    } else {
      let data = this.AllOrder.find(ob => ob.ProductId === ProductId);

      const yehidotInput = this.form.controls['Yehidot']
      const arizotInput = this.form.controls['Arizot']

      if (!data) {


        if ((BS === 1 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true)) && Stock < yehidotInput.value) {

          this.StockAlert = true
          yehidotInput.reset()
          arizotInput.reset()
        }

        if ((BS === 2 || BS === 4) && Stock < yehidotInput.value) {

          this.StockAlert = true
          yehidotInput.reset()
          arizotInput.reset()
        } else {

          this.AllOrder.push({
            Stock, ProductId, Product_Name, Price, ItemBarcode, ItemPicName, BD, BP, BM, MinPrice, qt, BS, ItemPack,
            PermPrice: Price,
            PriceInInput: Price,
            ArizotPrice: 0,
            ChangePrice: 0,
            ChangeDiscount: 0,
            TeudaPackQuantity: 0,
            TeudaBonusQuantity: 0,
            IfChangePriceOrDisc: 0,
            TeudaBonusPackQuantity: 0,
            TeudaRemark: "",
            TeudaItemRemark: "",
            Duplicate: "false",
            DuplicateOrder: "false",
            Ptve: this._ss.VersionNumber,
            TeudaQuantity: yehidotInput.value,
            YehidotPrice: Price * yehidotInput.value,
          })

          this.handleTeudaNum()
          this.handleTeudaCreateDate()

          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PKD = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].PKD
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].CPP = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].CPP

          if (this.Mode === false) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "OFFLINE"
          }

          if (this.Mode === true) {
            this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "ONLINE"
          }


          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        }

      } else {

        if (BS === 1 && Stock < yehidotInput.value + (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack)) {
          this.StockAlert = true
          yehidotInput.reset()
          arizotInput.reset()
        } else {
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity = yehidotInput.value
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].YehidotPrice = yehidotInput.value * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
        }

      }

      if (yehidotInput.value === null) {
        //TODO wut?
        if (yehidotInput.value === null) {
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity = 0
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].YehidotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
          localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

        }

      }

      if (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity === 0 && this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity === 0) {
        // this.FormReset()

        setTimeout(() => {
          if (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))] !== undefined) {
            if (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity === 0 && this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity === 0) {
              this.FormReset()
            }
          }
        }, 2000);

        //
        let data = this.AllProducts.find(ob => ob.ProductId === ProductId);
        let data2 = this.testpop.find(ob => ob.ProductId === ProductId);
        if (data !== undefined) {
          this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].TeudaTotalRow = 0
          this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].TeudaQuantity = 0
          this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity = 0
          this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].TeudaBonusQuantity = 0
          this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ChangePrice = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].NetPrice
          this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ChangeDiscount = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].discount
          // if (BD === 0) {
          //   this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].NetPrice = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price
          // }
        }
        if (data2 !== undefined) {
          this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].TeudaTotalRow = 0
          this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].TeudaQuantity = 0
          this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity = 0
          this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].TeudaBonusQuantity = 0
          this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].ChangePrice = this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].NetPrice
          this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].ChangeDiscount = this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].discount
          // if (BD === 0) {
          //   this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].NetPrice = this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].Price
          // }
        }
        //

        this.AllOrder.splice(this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId)), 1);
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
          this.TotalSumOAllOrder = 0
        }
      }

      this.GeneralFunction()

    }

  }
  //==========================================================================================================================================================>
  public ArizotInput({ Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, MinPrice, ItemPicName, BD, BP, BM, qt, BS }) {

    this.HelpPriceArizot = ItemPack * Price

    let data = this.AllOrder.find(ob => ob.ProductId === ProductId);

    const ArizotInput = this.form.controls['Arizot']
    const YehidotInput = this.form.controls['Yehidot']

    if (data === undefined) {

      if ((BS === 2 || BS === 5 || (BS === 3 && this._ss.BlockMlayParam3 === true)) && Stock < ArizotInput.value * ItemPack) {
        this.StockAlert = true
        YehidotInput.reset()
        ArizotInput.reset()
      }


      if ((BS === 1 || BS === 4) && Stock < ArizotInput.value * ItemPack) {
        this.StockAlert = true
        YehidotInput.reset()
        ArizotInput.reset()
      } else {
        this.AllOrder.push({
          Stock, ProductId, Product_Name, Price, ItemPack, ItemBarcode, ItemPicName, BD, BP, BM, MinPrice, qt, BS,
          ChangePrice: 0,
          YehidotPrice: 0,
          TeudaQuantity: 0,
          ChangeDiscount: 0,
          TeudaBonusQuantity: 0,
          IfChangePriceOrDisc: 0,
          TeudaBonusPackQuantity: 0,
          TeudaRemark: "",
          TeudaItemRemark: "",
          Duplicate: "false",
          DuplicateOrder: "false",
          PermPrice: Price,
          PriceInInput: Price,
          Ptve: this._ss.VersionNumber,
          TeudaPackQuantity: ArizotInput.value,
          ArizotPrice: this.HelpPriceArizot * ArizotInput.value,
        })

        this.handleTeudaNum()
        this.handleTeudaCreateDate()

        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].PKD = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].PKD
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].CPP = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].CPP


        if (typeof this.Mode === 'boolean') {
          this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem =
            this.Mode ? "OFFLINE" : "ONLINE"
        }

        // if (this.Mode === false) {
        //   this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "OFFLINE"
        // }

        // if (this.Mode === true) {
        //   this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].StatusInsertItem = "ONLINE"
        // }


        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

      }

    } else {

      if (BS === 1 && Stock < ArizotInput.value * ItemPack + this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity) {
        this.StockAlert = true
        YehidotInput.reset()
        ArizotInput.reset()
      } else {
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity = ArizotInput.value
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack
        this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
        localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))
      }

    }


    if (ArizotInput.value === null || ArizotInput.value === 0) {

      this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity = 0
      this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity * ItemPack
      this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice = this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].ArizotPrice * this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].Price
      localStorage.setItem("AllOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company, JSON.stringify(this.AllOrder))

    }

    if (this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaQuantity === 0 && this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity === 0 && this.AllOrder[this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId))].TeudaBonusQuantity === 0) {
      //
      let data = this.AllProducts.find(ob => ob.ProductId === ProductId);
      let data2 = this.testpop.find(ob => ob.ProductId === ProductId);
      if (data !== undefined) {
        this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].TeudaTotalRow = 0
        this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].TeudaQuantity = 0
        this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity = 0
        this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].TeudaBonusQuantity = 0
        this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ChangePrice = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].NetPrice
        this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].ChangeDiscount = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].discount
        // if (BD === 0) {
        //   this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].NetPrice = this.AllProducts[this.AllProducts.indexOf(this.AllProducts.find(ob => ob.ProductId === ProductId))].Price
        // }
      }
      if (data2 !== undefined) {
        this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].TeudaTotalRow = 0
        this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].TeudaQuantity = 0
        this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].TeudaPackQuantity = 0
        this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].TeudaBonusQuantity = 0
        this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].ChangePrice = this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].NetPrice
        this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].ChangeDiscount = this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].discount
        // if (BD === 0) {
        //   this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].NetPrice = this.testpop[this.testpop.indexOf(this.testpop.find(ob => ob.ProductId === ProductId))].Price
        // }
      }
      //

      this.AllOrder.splice(this.AllOrder.indexOf(this.AllOrder.find(ob => ob.ProductId === ProductId)), 1);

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
        this.TotalSumOAllOrder = 0
      }
    }

    this.GeneralFunction()


  }

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  public testpopsmall = []
  public MoveToProductCardSmall(ProductId) {

    this.showMoreDetails = false

    //PRODUCT IS IN LOWER CASE !!!!!!!!!
    this._ss.GetHearotPerProduct(ProductId).subscribe(
      res => {

        this.CommentsProduct = res
        this.CommentsProduct = this.CommentsProduct.recordset

        for (let x = 0; x < this.CommentsProduct.length; x++) {

          let str = this.CommentsProduct[x].HeadLineStr
          this.CommentsProduct[x].HeadLineStr = str.toString().toLowerCase()
        }


      }
    )

    this.FormReset()
    this.ProductIdForBack = ProductId
    this.ProductCard = true
    this.AllProductsDoble = this.AllProducts
    this.ShowHelpLine = false
    this.testpopsmall = []
    for (let x = 0; x < this.AllProductsDoble.length; x++) {
      if (this.AllProductsDoble[x].ProductId === ProductId) {
        this.testpopsmall.push(this.AllProductsDoble[x])
        break;
      }
    }

    setTimeout(() => {
      this.GeneralFunction()
    }, 50);
  }
  //==========================================================================================================================================================>

  public CommentsProductChoose
  public NewHearotParitWithClientId

  public MoveToProductCard(ProductId, number) {

    this.MinAlertChangePrice = false
    this.MinAlertChangeDiscount = false

    this.showMoreDetails = false

    this.FormReset()

    this.ProductCard = true

    this.ShowHelpLine = false
    this.testpop = []
    for (let x = 0; x < this.AllProducts.length; x++) {
      if (this.AllProducts[x].ProductId === ProductId) {
        this.testpop.push(this.AllProducts[x])
        break;
      }
    }

    console.log(this.testpop);

    if (this._ss.CustNum === '10134' || this._ss.CustNum === '10264' || this._ss.CustomerInformation.CustChangeCss1 === '1') {

      setTimeout(() => {
        if (number === 0) {
          if (this.testpop[0].qt === 0 || this.testpop[0].qt === 2) {
            document.getElementById("Arizot" + ProductId).focus()
          } else {
            document.getElementById("Yehidot" + ProductId).focus()
          }
        }


        if (number === 1) {
          document.getElementById("Yehidot" + ProductId).focus()
        }

        if (number === 2) {
          document.getElementById("Arizot" + ProductId).focus()
        }

        this.GeneralFunction()
      }, 50);

    } else {

      setTimeout(() => {
        if (number === 0) {
          if (this.testpop[0].qt === 0 || this.testpop[0].qt === 3) {
            document.getElementById("Yehidot" + ProductId).focus()
          } else {
            document.getElementById("Arizot" + ProductId).focus()
          }
        }


        if (number === 1) {
          document.getElementById("Yehidot" + ProductId).focus()
        }

        if (number === 2) {
          document.getElementById("Arizot" + ProductId).focus()
        }

        this.GeneralFunction()
      }, 50);

    }



    //PRODUCT IS IN LOWER CASE !!!!!!!!!
    setTimeout(() => {
      this._ss.GetHearotPerProduct(ProductId).subscribe(
        res => {

          this.CommentsProduct = res
          this.CommentsProduct = this.CommentsProduct.recordset

          for (let x = 0; x < this.CommentsProduct.length; x++) {

            let str = this.CommentsProduct[x].HeadLineStr
            this.CommentsProduct[x].HeadLineStr = str.toString().toLowerCase()
          }

          if (this._ss.CustNum === "10393") {
            this._ss.GetHearotPerProductClick(ProductId).subscribe(
              res => {

                this.CommentsProductChoose = res
                this.CommentsProductChoose = this.CommentsProductChoose.recordset

              }
            )
          }

        }
      )
    }, 100);

    // setTimeout(() => {
    //   this._ss.GetHearotPerProduct(ProductId).subscribe(
    //     res=>{

    //           this.CommentsProduct = res
    //           this.CommentsProduct =  this.CommentsProduct.recordset

    //           for(let x =0;x<this.CommentsProduct.length;x++){

    //             let str = this.CommentsProduct[x].HeadLineStr
    //             this.CommentsProduct[x].HeadLineStr = str.toString().toLowerCase()
    //           }

    //           this._ss.GetHearotPerProductClients(ProductId).subscribe(
    //             res=>{

    //                   this.NewHearotParitWithClientId = res
    //                   this.NewHearotParitWithClientId =  this.NewHearotParitWithClientId.recordset

    //                   if(this._ss.CustNum === "10393"){
    //                     this._ss.GetHearotPerProductClick(ProductId).subscribe(
    //                       res=>{

    //                             this.CommentsProductChoose = res
    //                             this.CommentsProductChoose =  this.CommentsProductChoose.recordset

    //                       }
    //                     )
    //                   }

    //             }
    //           )

    //     }
    //   )
    // }, 100);


  }

  public BackToProductsAll() {

    this.FormReset()
    this.OneProductPop = false
    this.ProductCard = false

    var elmnt = document.getElementById("Product" + this.ProductIdForBack);
    elmnt.scrollIntoView({ block: "center" });

    setTimeout(() => {
      this.GeneralFunction()
    }, 20);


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
  public AreYouSureDeletePop = false

  public OpenAreYouSureDeletePop() {
    this.AreYouSureDeletePop = true
  }

  public CloseAreYouSureDeletePop() {
    this.AreYouSureDeletePop = false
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
  //SEARCH ALL PRODUCTS // UP
  //==========================================================================================================================================================>

  //Search start of word if less than 2 chars, or the exact string if more.
  public SearchProducts() {
    this.virtualScroll.scrollToIndex(0);

    if (this.form.controls['ProductSearch'].value === null) {

    } else {


      this.ProductCard = false
      this.FormReset()
      this.onepush = false


      // if(this.ShowHelpLine === false){

      //   this.ProductCard = false

      // }

      window.scrollTo(0, 0);

      if (this.SearchProductInAllProducts === true) {
        this.SearchProductInAllProductsFunction()
      } else {

        this.AllProducts = []

        this.SearchErrorPop = false

        if (this.form.controls['SearchOptions'].value === "Name") {

          if (this.form.controls['ProductSearch'].value === "" || this.form.controls['ProductSearch'].value.length === 0) {

            this.AllProducts = this.AllProductsSearch

            // for (let x = 0; x < this.AllProductsSearch.length; x++) {
            //   this.AllProducts.push(this.AllProductsSearch[x])
            // }
            this.onepush = true
            this.SearchErrorPop = false

          }
          if (this.form.controls['ProductSearch'].value.length === 1) {
            for (let x = 0; x < this.AllProductsSearch.length; x++) {
              if (this.AllProductsSearch[x].Product_Name.toString().slice(0, 1).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, 1).toLowerCase()
              ) {
                this.AllProducts.push(this.AllProductsSearch[x])

              }
            }
          }
          if (this.form.controls['ProductSearch'].value.length === 2) {
            for (let x = 0; x < this.AllProductsSearch.length; x++) {
              if (this.AllProductsSearch[x].Product_Name.toString().slice(0, 2).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, 2).toLowerCase()
              ) {
                this.AllProducts.push(this.AllProductsSearch[x])

              }
            }
          }
          if (this.form.controls['ProductSearch'].value.length > 2) {
            for (let x = 0; x < this.AllProductsSearch.length; x++) {
              for (let z = 0; z < 50; z++) {
                if (this.AllProductsSearch[x].Product_Name.toString()
                  .slice(z, this.form.controls['ProductSearch'].value.length + z).toLowerCase() ===
                  this.form.controls['ProductSearch'].value.toString().toLowerCase()
                  ||
                  this.AllProductsSearch[x].Product_NameFilterd.toString()
                    .slice(z, this.form.controls['ProductSearch'].value.length + z).toLowerCase() ===
                  this.form.controls['ProductSearch'].value.toString().toLowerCase()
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
            this.SearchErrorPop = true
          }

        }

        if (this.form.controls['SearchOptions'].value === "Code") {

          if (this.form.controls['ProductSearch'].value === "" || this.form.controls['ProductSearch'].value.length === 0) {

            for (let x = 0; x < this.AllProductsSearch.length; x++) {
              this.AllProducts.push(this.AllProductsSearch[x])

            }
            this.onepush = true
            this.SearchErrorPop = false

          }
          if (this.form.controls['ProductSearch'].value.length === 1) {
            for (let x = 0; x < this.AllProductsSearch.length; x++) {
              if (
                this.AllProductsSearch[x].ProductId.toString().slice(0, 1).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, 1).toLowerCase()
              ) {
                this.AllProducts.push(this.AllProductsSearch[x])

              }
            }
          }
          if (this.form.controls['ProductSearch'].value.length === 2) {
            for (let x = 0; x < this.AllProductsSearch.length; x++) {
              if (
                this.AllProductsSearch[x].ProductId.toString().slice(0, 2).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, 2).toLowerCase()
              ) {
                this.AllProducts.push(this.AllProductsSearch[x])

              }
            }
          }
          if (this.form.controls['ProductSearch'].value.length > 2) {
            for (let x = 0; x < this.AllProductsSearch.length; x++) {
              for (let z = 0; z < 50; z++) {
                if (this.AllProductsSearch[x].ProductId.toString().slice(z, this.form.controls['ProductSearch'].value.length + z).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, this.form.controls['ProductSearch'].value.length).toLowerCase() ||
                this.AllProductsSearch[x].ProductIdFilterd.toString().slice(z, this.form.controls['ProductSearch'].value.length + z).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, this.form.controls['ProductSearch'].value.length).toLowerCase()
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
            this.SearchErrorPop = true
          }

        }

        if (this.form.controls['SearchOptions'].value === "Barcode") {

          if (this.form.controls['ProductSearch'].value === "" || this.form.controls['ProductSearch'].value.length === 0) {

            for (let x = 0; x < this.AllProductsSearch.length; x++) {
              this.AllProducts.push(this.AllProductsSearch[x])

            }
            this.onepush = true
            this.SearchErrorPop = false

          }
          if (this.form.controls['ProductSearch'].value.length === 1) {

          }
          if (this.form.controls['ProductSearch'].value.length === 2) {

          }
          if (this.form.controls['ProductSearch'].value.length > 2) {
            for (let x = 0; x < this.AllProductsSearch.length; x++) {
              for (let z = 0; z < 50; z++) {
                if (this.AllProductsSearch[x].ItemBarcode.toString().slice(z, this.form.controls['ProductSearch'].value.length + z).toLowerCase() === this.form.controls['ProductSearch'].value.toString().toLowerCase()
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
            this.SearchErrorPop = true
          }

        }

        if (this.form.controls['SearchOptions'].value === "" || this.form.controls['SearchOptions'].value === null) {

          if (this.form.controls['ProductSearch'].value === "" || this.form.controls['ProductSearch'].value.length === 0) {

            for (let x = 0; x < this.AllProductsSearch.length; x++) {
              this.AllProducts.push(this.AllProductsSearch[x])

            }
            this.onepush = true
            this.SearchErrorPop = false

          }
          if (this.form.controls['ProductSearch'].value.length === 1) {
            for (let x = 0; x < this.AllProductsSearch.length; x++) {
              if (this.AllProductsSearch[x].Product_Name.toString().slice(0, 1).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, 1).toLowerCase() ||
                this.AllProductsSearch[x].ProductId.toString().slice(0, 1).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, 1).toLowerCase() ||
                this.AllProductsSearch[x].ItemExtra1.toString().slice(0, 1).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, 1).toLowerCase()
              ) {
                this.AllProducts.push(this.AllProductsSearch[x])

              }
            }
          }
          if (this.form.controls['ProductSearch'].value.length === 2) {
            for (let x = 0; x < this.AllProductsSearch.length; x++) {
              if (this.AllProductsSearch[x].Product_Name.toString().slice(0, 2).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, 2).toLowerCase() ||
                this.AllProductsSearch[x].ProductId.toString().slice(0, 2).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, 2).toLowerCase() ||
                this.AllProductsSearch[x].ItemExtra1.toString().slice(0, 2).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, 2).toLowerCase()
              ) {
                this.AllProducts.push(this.AllProductsSearch[x])

              }
            }
          }



          if (this.form.controls['ProductSearch'].value.length > 2) {
            // if (this.form.controls['ProductSearch'].value && !this.form.controls['ProductSearch'].value.match(/\s/)){
            for (let x = 0; x < this.AllProductsSearch.length; x++) {
              for (let z = 0; z < 50; z++) {
                if (this.AllProductsSearch[x].Product_Name.toString().slice(z, this.form.controls['ProductSearch'].value.length + z).toLowerCase() === this.form.controls['ProductSearch'].value.toString().toLowerCase() ||
                  this.AllProductsSearch[x].ProductId.toString().slice(z, this.form.controls['ProductSearch'].value.length + z).toLowerCase() === this.form.controls['ProductSearch'].value.toString().toLowerCase() ||
                  this.AllProductsSearch[x].ItemBarcode.toString().slice(z, this.form.controls['ProductSearch'].value.length + z).toLowerCase() === this.form.controls['ProductSearch'].value.toString().toLowerCase() ||
                  this.AllProductsSearch[x].Product_NameFilterd.toString().slice(z, this.form.controls['ProductSearch'].value.length + z).toLowerCase() === this.form.controls['ProductSearch'].value.toString().toLowerCase() ||
                  this.AllProductsSearch[x].ProductIdFilterd.toString().slice(z, this.form.controls['ProductSearch'].value.length + z).toLowerCase() === this.form.controls['ProductSearch'].value.toString().toLowerCase() ||
                  this.AllProductsSearch[x].ItemExtra1.toString().slice(z, this.form.controls['ProductSearch'].value.length + z).toLowerCase() === this.form.controls['ProductSearch'].value.toString().toLowerCase()
                ) {
                  let data = this.AllProducts.find(ob => ob.ProductId === this.AllProductsSearch[x].ProductId);
                  if (data === undefined) {
                    this.AllProducts.push(this.AllProductsSearch[x])
                  }

                }
              }
            }
            // }

          }



          if (this.form.controls['ProductSearch'].value.length > 4) {
            for (let z = 0; z < this.AllProductsSearch.length; z++) {

              let arrSearch = this.form.controls['ProductSearch'].value.toLowerCase().split(' ');
              let arrProduct = this.AllProductsSearch[z].Product_Name.toLowerCase().split(' ');
              for (let x = 0; x < arrProduct.length; x++) {
                for (let y = 0; y < arrSearch.length; y++) {


                  if (arrSearch.length === 2) {

                    // console.log('matching regex')

                    // const regexp1 = new RegExp(arrSearch[0],'i')
                    // const regexp2 = new RegExp(arrSearch[1],'i')

                    // const joinedArr = arrProduct.join('')

                    let data = arrProduct.find(ob => ob === arrSearch[0]);
                    let data2 = arrProduct.find(ob => ob === arrSearch[1]);
                    // let data = regexp1.test(joinedArr)
                    // let data2 = regexp2.test(joinedArr)
                    // let data = arrProduct.find(ob => ob.match(this.helpSearch(arrSearch[0])));
                    // let data2 = arrProduct.find(ob => ob.match(this.helpSearch(arrSearch[1])));

                    if (data !== undefined && data2 !== undefined) {

                      let data = this.AllProducts.find(ob => ob.ProductId === this.AllProductsSearch[z].ProductId);
                      if (data === undefined) {
                        this.AllProducts.push(this.AllProductsSearch[z])
                      }

                    }

                  }

                  if (arrSearch.length === 3) {

                    let data = arrProduct.find(ob => ob === arrSearch[0]);
                    let data2 = arrProduct.find(ob => ob === arrSearch[1]);
                    let data3 = arrProduct.find(ob => ob === arrSearch[2]);

                    if (data !== undefined && data2 !== undefined && data3 !== undefined) {

                      let data = this.AllProducts.find(ob => ob.ProductId === this.AllProductsSearch[z].ProductId);
                      if (data === undefined) {
                        this.AllProducts.push(this.AllProductsSearch[z])
                      }

                    }


                  }

                  if (arrSearch.length === 4) {

                    let data = arrProduct.find(ob => ob === arrSearch[0]);
                    let data2 = arrProduct.find(ob => ob === arrSearch[1]);
                    let data3 = arrProduct.find(ob => ob === arrSearch[2]);
                    let data4 = arrProduct.find(ob => ob === arrSearch[3]);

                    if (data !== undefined && data2 !== undefined && data3 !== undefined && data4 !== undefined) {

                      let data = this.AllProducts.find(ob => ob.ProductId === this.AllProductsSearch[z].ProductId);
                      if (data === undefined) {
                        this.AllProducts.push(this.AllProductsSearch[z])
                      }

                    }


                  }


                }
              }
            }
          }


          if (this.AllProducts.length === 0) {
            this.SearchErrorPop = true
          }

        }

      }

      console.log(this.AllProducts)

      this.GeneralFunction()
      //-------------------->

    }

  }
  //==========================================================================================================================================================>
  //SEARCH ALL PRODUCTS // DOWN
  //==========================================================================================================================================================>

  //==========================================================================================================================================================>

  //==========================================================================================================================================================>
  //SEARCH PRODUCTS IN SPECIFIC SECTION// UP
  //==========================================================================================================================================================>

  public SearchProductInAllProductsFunction() {
    this.virtualScroll.scrollToIndex(0);
    if (this.form.controls['ProductSearch'].value === null) {

    } else {
      this.AllProducts = []

      this.SearchErrorPop = false

      if (this.form.controls['ProductSearch'].value === "" || this.form.controls['ProductSearch'].value.length === 0) {
        for (let x = 0; x < this.SaveSectionSearch.length; x++) {
          this.AllProducts.push(this.SaveSectionSearch[x])

        }
      }
      if (this.form.controls['ProductSearch'].value.length === 1) {
        for (let x = 0; x < this.SaveSectionSearch.length; x++) {
          if (this.SaveSectionSearch[x].Product_Name.toString().slice(0, 1).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, 1).toLowerCase() ||
            this.SaveSectionSearch[x].ProductId.toString().slice(0, 1).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, 1).toLowerCase() ||
            this.SaveSectionSearch[x].ItemBarcode.toString().slice(0, 1).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, 1).toLowerCase()
          ) {
            this.AllProducts.push(this.SaveSectionSearch[x])

          }
        }
      }
      if (this.form.controls['ProductSearch'].value.length === 2) {
        for (let x = 0; x < this.SaveSectionSearch.length; x++) {
          if (this.SaveSectionSearch[x].Product_Name.toString().slice(0, 2).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, 2).toLowerCase() ||
            this.SaveSectionSearch[x].ProductId.toString().slice(0, 2).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, 2).toLowerCase() ||
            this.SaveSectionSearch[x].ItemBarcode.toString().slice(0, 2).toLowerCase() === this.form.controls['ProductSearch'].value.toString().slice(0, 2).toLowerCase()
          ) {
            this.AllProducts.push(this.SaveSectionSearch[x])

          }
        }
      }
      if (this.form.controls['ProductSearch'].value.length > 2) {
        for (let x = 0; x < this.SaveSectionSearch.length; x++) {
          for (let z = 0; z < 50; z++) {
            if (this.SaveSectionSearch[x].Product_Name.toString().slice(z, this.form.controls['ProductSearch'].value.length + z).toLowerCase() === this.form.controls['ProductSearch'].value.toString().toLowerCase() ||
              this.SaveSectionSearch[x].ProductId.toString().slice(z, this.form.controls['ProductSearch'].value.length + z).toLowerCase() === this.form.controls['ProductSearch'].value.toString().toLowerCase() ||
              this.SaveSectionSearch[x].ItemBarcode.toString().slice(z, this.form.controls['ProductSearch'].value.length + z).toLowerCase() === this.form.controls['ProductSearch'].value.toString().toLowerCase() ||
              this.SaveSectionSearch[x].Product_NameFilterd.toString().slice(z, this.form.controls['ProductSearch'].value.length + z).toLowerCase() === this.form.controls['ProductSearch'].value.toString().toLowerCase() ||
              this.SaveSectionSearch[x].ProductIdFilterd.toString().slice(z, this.form.controls['ProductSearch'].value.length + z).toLowerCase() === this.form.controls['ProductSearch'].value.toString().toLowerCase() ||
              this.SaveSectionSearch[x].ItemExtra1.toString().slice(z, this.form.controls['ProductSearch'].value.length + z).toLowerCase() === this.form.controls['ProductSearch'].value.toString().toLowerCase()
            ) {
              let data = this.AllProducts.find(ob => ob.ProductId === this.SaveSectionSearch[x].ProductId);
              if (data === undefined) {
                this.AllProducts.push(this.SaveSectionSearch[x])
              }

            }
          }
        }
      }

      if (this.form.controls['ProductSearch'].value.length > 4) {
        for (let z = 0; z < this.SaveSectionSearch.length; z++) {

          let arrSearch: string[] = this.form.controls['ProductSearch'].value.toLowerCase().split(' ');
          let arrProduct: string[] = this.SaveSectionSearch[z].Product_Name.toLowerCase().split(' ');
          for (let x = 0; x < arrProduct.length; x++) {
            for (let y = 0; y < arrSearch.length; y++) {


              if (arrSearch.length === 2) {

                let data = arrProduct.find((ob) => ob === arrSearch[0]);
                let data2 = arrProduct.find((ob) => ob === arrSearch[1]);
                // let data = arrProduct.find((ob) => ob.match(this.helpSearch(arrSearch[0])));
                // let data2 = arrProduct.find((ob) => ob.match(this.helpSearch(arrSearch[1])));

                if (data !== undefined && data2 !== undefined) {

                  let data = this.AllProducts.find(ob => ob.ProductId === this.SaveSectionSearch[z].ProductId);
                  if (data === undefined) {
                    this.AllProducts.push(this.SaveSectionSearch[z])
                  }

                }

              }

              if (arrSearch.length === 3) {

                let data = arrProduct.find(ob => ob === arrSearch[0]);
                let data2 = arrProduct.find(ob => ob === arrSearch[1]);
                let data3 = arrProduct.find(ob => ob === arrSearch[2]);

                if (data !== undefined && data2 !== undefined && data3 !== undefined) {

                  let data = this.AllProducts.find(ob => ob.ProductId === this.SaveSectionSearch[z].ProductId);
                  if (data === undefined) {
                    this.AllProducts.push(this.SaveSectionSearch[z])
                  }

                }


              }

              if (arrSearch.length === 4) {

                let data = arrProduct.find(ob => ob === arrSearch[0]);
                let data2 = arrProduct.find(ob => ob === arrSearch[1]);
                let data3 = arrProduct.find(ob => ob === arrSearch[2]);
                let data4 = arrProduct.find(ob => ob === arrSearch[3]);

                if (data !== undefined && data2 !== undefined && data3 !== undefined && data4 !== undefined) {

                  let data = this.AllProducts.find(ob => ob.ProductId === this.SaveSectionSearch[z].ProductId);
                  if (data === undefined) {
                    this.AllProducts.push(this.SaveSectionSearch[z])
                  }

                }


              }


            }
          }
        }
      }

      if (this.AllProducts.length === 0) {
        this.SearchErrorPop = true
      }
      this.GeneralFunction()
      //-------------------->


    }


  }

  helpSearch(string: string) {
    return this._ss.padTroublesomeCharacterWithSlash(string)
  }
  //==========================================================================================================================================================>
  //SEARCH PRODUCTS IN SPECIFIC SECTION// DOWN
  //==========================================================================================================================================================>

  //==========================================================================================================================================================>

  //==========================================================================================================================================================>
  //SEARCH SECTION // UP
  //==========================================================================================================================================================>
  public SearchSection() {

    window.scrollTo(0, 0);

    this.Groups = []

    if (this.form.controls['SectionSearch'].value === "" || this.form.controls['SectionSearch'].value.length === 0) {
      for (let x = 0; x < this.GroupsSearch.length; x++) {
        this.Groups.push(this.GroupsSearch[x])
      }
    }
    if (this.form.controls['SectionSearch'].value.length === 1) {
      for (let x = 0; x < this.GroupsSearch.length; x++) {
        if (this.GroupsSearch[x].GroupName.toString().slice(0, 1) === this.form.controls['SectionSearch'].value.toString().slice(0, 1) ||
          this.GroupsSearch[x].GroupId.toString().slice(0, 1) === this.form.controls['SectionSearch'].value.toString().slice(0, 1)
        ) {
          this.Groups.push(this.GroupsSearch[x])
          if (this.Groups.length === 30) {
            break;
          }
        }
      }
    }
    if (this.form.controls['SectionSearch'].value.length === 2) {
      for (let x = 0; x < this.GroupsSearch.length; x++) {
        if (this.GroupsSearch[x].GroupName.toString().slice(0, 2) === this.form.controls['SectionSearch'].value.toString().slice(0, 2) ||
          this.GroupsSearch[x].GroupId.toString().slice(0, 2) === this.form.controls['SectionSearch'].value.toString().slice(0, 2)
        ) {
          this.Groups.push(this.GroupsSearch[x])
          if (this.Groups.length === 30) {
            break;
          }
        }
      }
    }
    if (this.form.controls['SectionSearch'].value.length === 3) {
      for (let x = 0; x < this.GroupsSearch.length; x++) {
        if (this.GroupsSearch[x].GroupName.toString().slice(0, 3) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupName.toString().slice(1, 4) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupName.toString().slice(2, 5) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupName.toString().slice(3, 6) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupName.toString().slice(4, 7) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupName.toString().slice(5, 8) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupName.toString().slice(6, 9) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupName.toString().slice(7, 10) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupName.toString().slice(8, 11) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupName.toString().slice(9, 12) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupName.toString().slice(10, 13) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupName.toString().slice(11, 14) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupName.toString().slice(12, 15) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupName.toString().slice(13, 16) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupName.toString().slice(14, 17) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupName.toString().slice(15, 18) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupName.toString().slice(16, 19) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupName.toString().slice(17, 20) === this.form.controls['SectionSearch'].value.toString().slice(0, 3) ||
          this.GroupsSearch[x].GroupId.toString().slice(0, 3) === this.form.controls['SectionSearch'].value.toString().slice(0, 3)
        ) {
          this.Groups.push(this.GroupsSearch[x])
          if (this.Groups.length === 30) {
            break;
          }
        }
      }
    }
    if (this.form.controls['SectionSearch'].value.length === 4) {
      for (let x = 0; x < this.GroupsSearch.length; x++) {
        if (this.GroupsSearch[x].GroupName.toString().slice(0, 4) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
          this.GroupsSearch[x].GroupName.toString().slice(1, 4) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
          this.GroupsSearch[x].GroupName.toString().slice(2, 6) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
          this.GroupsSearch[x].GroupName.toString().slice(3, 7) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
          this.GroupsSearch[x].GroupName.toString().slice(4, 8) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
          this.GroupsSearch[x].GroupName.toString().slice(5, 9) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
          this.GroupsSearch[x].GroupName.toString().slice(6, 10) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
          this.GroupsSearch[x].GroupName.toString().slice(7, 11) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
          this.GroupsSearch[x].GroupName.toString().slice(8, 12) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
          this.GroupsSearch[x].GroupName.toString().slice(9, 13) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
          this.GroupsSearch[x].GroupName.toString().slice(10, 14) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
          this.GroupsSearch[x].GroupName.toString().slice(11, 15) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
          this.GroupsSearch[x].GroupName.toString().slice(12, 16) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
          this.GroupsSearch[x].GroupName.toString().slice(13, 17) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
          this.GroupsSearch[x].GroupName.toString().slice(14, 18) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
          this.GroupsSearch[x].GroupName.toString().slice(15, 19) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
          this.GroupsSearch[x].GroupName.toString().slice(16, 20) === this.form.controls['SectionSearch'].value.toString().slice(0, 4) ||
          this.GroupsSearch[x].GroupId.toString().slice(0, 4) === this.form.controls['SectionSearch'].value.toString().slice(0, 4)
        ) {
          this.Groups.push(this.GroupsSearch[x])
          if (this.Groups.length === 30) {
            break;
          }
        }
      }
    }
    if (this.form.controls['SectionSearch'].value.length === 5) {
      for (let x = 0; x < this.GroupsSearch.length; x++) {
        if (this.GroupsSearch[x].GroupName.toString().slice(0, 5) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
          this.GroupsSearch[x].GroupName.toString().slice(1, 6) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
          this.GroupsSearch[x].GroupName.toString().slice(2, 7) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
          this.GroupsSearch[x].GroupName.toString().slice(3, 8) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
          this.GroupsSearch[x].GroupName.toString().slice(4, 9) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
          this.GroupsSearch[x].GroupName.toString().slice(5, 10) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
          this.GroupsSearch[x].GroupName.toString().slice(6, 11) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
          this.GroupsSearch[x].GroupName.toString().slice(7, 12) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
          this.GroupsSearch[x].GroupName.toString().slice(8, 13) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
          this.GroupsSearch[x].GroupName.toString().slice(9, 14) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
          this.GroupsSearch[x].GroupName.toString().slice(10, 15) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
          this.GroupsSearch[x].GroupName.toString().slice(11, 16) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
          this.GroupsSearch[x].GroupName.toString().slice(12, 17) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
          this.GroupsSearch[x].GroupName.toString().slice(13, 18) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
          this.GroupsSearch[x].GroupName.toString().slice(14, 19) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
          this.GroupsSearch[x].GroupName.toString().slice(15, 20) === this.form.controls['SectionSearch'].value.toString().slice(0, 5) ||
          this.GroupsSearch[x].GroupId.toString().slice(0, 5) === this.form.controls['SectionSearch'].value.toString().slice(0, 5)
        ) {
          this.Groups.push(this.GroupsSearch[x])
          if (this.Groups.length === 30) {
            break;
          }
        }
      }
    }
    if (this.form.controls['SectionSearch'].value.length === 6) {
      for (let x = 0; x < this.GroupsSearch.length; x++) {
        if (this.GroupsSearch[x].GroupName.toString().slice(0, 6) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
          this.GroupsSearch[x].GroupName.toString().slice(1, 7) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
          this.GroupsSearch[x].GroupName.toString().slice(2, 8) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
          this.GroupsSearch[x].GroupName.toString().slice(3, 9) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
          this.GroupsSearch[x].GroupName.toString().slice(4, 10) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
          this.GroupsSearch[x].GroupName.toString().slice(5, 11) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
          this.GroupsSearch[x].GroupName.toString().slice(6, 12) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
          this.GroupsSearch[x].GroupName.toString().slice(7, 13) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
          this.GroupsSearch[x].GroupName.toString().slice(8, 14) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
          this.GroupsSearch[x].GroupName.toString().slice(9, 15) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
          this.GroupsSearch[x].GroupName.toString().slice(10, 16) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
          this.GroupsSearch[x].GroupName.toString().slice(11, 17) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
          this.GroupsSearch[x].GroupName.toString().slice(12, 18) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
          this.GroupsSearch[x].GroupName.toString().slice(13, 19) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
          this.GroupsSearch[x].GroupName.toString().slice(14, 20) === this.form.controls['SectionSearch'].value.toString().slice(0, 6) ||
          this.GroupsSearch[x].GroupId.toString().slice(0, 6) === this.form.controls['SectionSearch'].value.toString().slice(0, 6)
        ) {
          this.Groups.push(this.GroupsSearch[x])
          if (this.Groups.length === 30) {
            break;
          }
        }
      }
    }
    if (this.form.controls['SectionSearch'].value.length === 7) {
      for (let x = 0; x < this.GroupsSearch.length; x++) {
        if (this.GroupsSearch[x].GroupName.toString().slice(0, 7) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
          this.GroupsSearch[x].GroupName.toString().slice(1, 8) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
          this.GroupsSearch[x].GroupName.toString().slice(2, 9) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
          this.GroupsSearch[x].GroupName.toString().slice(3, 10) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
          this.GroupsSearch[x].GroupName.toString().slice(4, 11) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
          this.GroupsSearch[x].GroupName.toString().slice(5, 12) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
          this.GroupsSearch[x].GroupName.toString().slice(6, 13) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
          this.GroupsSearch[x].GroupName.toString().slice(7, 14) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
          this.GroupsSearch[x].GroupName.toString().slice(8, 15) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
          this.GroupsSearch[x].GroupName.toString().slice(9, 16) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
          this.GroupsSearch[x].GroupName.toString().slice(10, 17) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
          this.GroupsSearch[x].GroupName.toString().slice(11, 18) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
          this.GroupsSearch[x].GroupName.toString().slice(12, 19) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
          this.GroupsSearch[x].GroupName.toString().slice(13, 20) === this.form.controls['SectionSearch'].value.toString().slice(0, 7) ||
          this.GroupsSearch[x].GroupId.toString().slice(0, 7) === this.form.controls['SectionSearch'].value.toString().slice(0, 7)
        ) {
          this.Groups.push(this.GroupsSearch[x])
          if (this.Groups.length === 30) {
            break;
          }
        }
      }
    }
    if (this.form.controls['SectionSearch'].value.length === 8) {
      for (let x = 0; x < this.GroupsSearch.length; x++) {
        if (this.GroupsSearch[x].GroupName.toString().slice(0, 8) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
          this.GroupsSearch[x].GroupName.toString().slice(1, 9) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
          this.GroupsSearch[x].GroupName.toString().slice(2, 10) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
          this.GroupsSearch[x].GroupName.toString().slice(3, 11) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
          this.GroupsSearch[x].GroupName.toString().slice(4, 12) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
          this.GroupsSearch[x].GroupName.toString().slice(5, 13) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
          this.GroupsSearch[x].GroupName.toString().slice(6, 14) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
          this.GroupsSearch[x].GroupName.toString().slice(7, 15) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
          this.GroupsSearch[x].GroupName.toString().slice(8, 16) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
          this.GroupsSearch[x].GroupName.toString().slice(9, 17) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
          this.GroupsSearch[x].GroupName.toString().slice(10, 18) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
          this.GroupsSearch[x].GroupName.toString().slice(11, 19) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
          this.GroupsSearch[x].GroupName.toString().slice(12, 20) === this.form.controls['SectionSearch'].value.toString().slice(0, 8) ||
          this.GroupsSearch[x].GroupId.toString().slice(0, 8) === this.form.controls['SectionSearch'].value.toString().slice(0, 8)
        ) {
          this.Groups.push(this.GroupsSearch[x])
          if (this.Groups.length === 30) {
            break;
          }
        }
      }
    }
    if (this.form.controls['SectionSearch'].value.length === 9) {
      for (let x = 0; x < this.GroupsSearch.length; x++) {
        if (this.GroupsSearch[x].GroupName.toString().slice(0, 9) === this.form.controls['SectionSearch'].value.toString().slice(0, 9) ||
          this.GroupsSearch[x].GroupId.toString().slice(0, 9) === this.form.controls['SectionSearch'].value.toString().slice(0, 9)
        ) {
          this.Groups.push(this.GroupsSearch[x])
          if (this.Groups.length === 30) {
            break;
          }
        }
      }
    }
    if (this.form.controls['SectionSearch'].value.length === 10) {
      for (let x = 0; x < this.GroupsSearch.length; x++) {
        if (this.GroupsSearch[x].GroupName.toString().slice(0, 10) === this.form.controls['SectionSearch'].value.toString().slice(0, 10) ||
          this.GroupsSearch[x].GroupId.toString().slice(0, 10) === this.form.controls['SectionSearch'].value.toString().slice(0, 10)
        ) {
          this.Groups.push(this.GroupsSearch[x])
          if (this.Groups.length === 30) {
            break;
          }
        }
      }
    }

    //-------------------->
  }

  handleGroupDiscountsClientAndCompanyFilter() {
    this.allGroupDiscounts = this.allGroupDiscounts.filter(grp => grp.cl == this._ss.OneClientInfo.ClientId && grp.cm == (this._ss.OneClientInfo.company || 1))
    console.log({ groupDiscountsAfterFilter: this.allGroupDiscounts })
  }

  //==========================================================================================================================================================>
  //SEARCH SECTION // DOWN
  //=====================================================================================================================================================================================================================================================================>
  viewTypes = {
    Big: 'big',
    Small: 'small',
    Medium: 'medium',
    Inline: 'inline'
  };
  scrollTypes = {
    Up: 'up',
    Down: 'down'
  };
  productType: string = this.viewTypes.Inline;
  filterSortActive = false;
  filterSortBlock = false;
  presentBlock = false;
  showDepartmentsPopup = false;
  showDepartmentsList = false;
  showProductPopup = false;
  showProductDetailPopup = false;
  showSortPopup = false;
  showSortList = false;
  windowScroll = false;
  HelpSwitchStyleAllProducts = []
  inlineProducts = [
    {
      title: 'test1',
      packaging: 4,
      present: {
        icon: true,
        showContent: false
      }
    },
    {
      title: 'test2',
      packaging: 5,
      present: {
        icon: true,
        showContent: false
      }
    },
    {
      title: 'test3',
      packaging: 6,
      present: {
        icon: true,
        showContent: false
      }
    },
  ];
  addComment = false;
  windowWidth: number;
  scrollType = '';


  burgerMenu = false;
  burgerMenuNoScroll = false;
  headerAbsolute = false;
  showLogoutPopup = false;
  showAddPopup = false;

  defaultPositionY = 0;
  offsetTop = null;

  // @HostListener('window:scroll', ['$event']) onScrollEvent(): void {
  // const currentPositionY = window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0;
  // const deltaY = this.defaultPositionY - currentPositionY;

  // this.offsetTop = null;
  // this.windowScroll = window.pageYOffset !== 0;
  // this.scrollType = deltaY > 0 ? this.scrollTypes.Up : this.scrollTypes.Down ;
  // this.defaultPositionY = currentPositionY;

  // if (window.pageYOffset === 0) {
  //   this.scrollType = this.scrollTypes.Up;
  // }
  // }

  mouseWheelFunc(event): string {
    const delta = Math.max(-1, Math.min(1, (event.wheelDelta || -event.detail)));

    return delta > 0 ? this.scrollTypes.Up : delta < 0 ? this.scrollTypes.Down : '';
  }

  setProductSmallView(): string {
    return this.windowWidth >= 768 ? this.viewTypes.Medium : this.viewTypes.Small;
  }

  setProductMediumView(): string {
    return this.windowWidth >= 768 ? this.viewTypes.Small : this.viewTypes.Medium;
  }

  chooseViewType(type: string): void {
    this.HelpSwitchStyleAllProducts = this.AllProducts
    this.AllProducts = []
    this.productType = type;
    this.ProductCard = false
    window.scrollTo(0, 0);

    localStorage.setItem("view", type)


    if (this.SearchProductInAllProducts === false) {

      for (let x = 0; x < this.HelpSwitchStyleAllProducts.length; x++) {

        this.AllProducts.push(this.HelpSwitchStyleAllProducts[x])

      }

    } else {

      for (let x = 0; x < this.HelpSwitchStyleAllProducts.length; x++) {

        this.AllProducts.push(this.HelpSwitchStyleAllProducts[x])

      }
    }

    for (let x = 0; x < this.AllProducts.length; x++) {
      this.AllProducts[x].present.showContent = false

    }
    setTimeout(() => {
      this.GeneralFunction()
    }, 50);
    this.FormReset()
  }

  showHideSortBlock(value: boolean): void {
    this.filterSortActive = value;
    this.filterSortBlock = value;
  }

  showHideDepartmentsPopup(value: boolean): void {
    this.addRemoveBodyClass(value);

    this.showDepartmentsPopup = value;

    if (this.HasMainGroup === '1') {
      // this.HasMahlakotMain = 1
      // this.Groups = this._ss.SaveMainGroups
      // this.GroupsSearch = this._ss.SaveMainGroups

    }
  }

  public ResetGroups() {

    if (this.HasMainGroup === '1') {
      this.HasMahlakotMain = 1
      this.Groups = this._ss.SaveMainGroups
      this.GroupsSearch = this._ss.SaveMainGroups

    }
  }

  showHideSortPopup(value: boolean, key: string): void {
    this.addRemoveBodyClass(value);

    this.showSortPopup = value;

    //TODO Needs to be rewritten as unclosured dependency to affect
    // ? What's the point of this part ? What was the intention ?
    if (key == 'forget') {
      document.querySelectorAll('ItemExtra1').forEach((el: HTMLDivElement) => {
        el.style.backgroundColor = 'white'
      })
    }
  }

  showHideSortList(): void {
    this.showSortList = !this.showSortList;
  }

  addRemoveBodyClass(value: boolean): void {
    if (value) {
      document.body.classList.add('no-scroll');
    } else {
      document.body.classList.remove('no-scroll');
    }
  }

  showPresentContent(index): void {
    this.AllProducts.forEach((product, i) => {
      product.present.showContent = index === i && !product.present.showContent;
    });

    setTimeout(() => {
      this.FormReset()
      this.GeneralFunction()

    }, 100);
  }

  showHideProductPopup(value: boolean): void {
    this.addRemoveBodyClass(value);

    this.showProductPopup = value;
  }

  showHideProductDetailPopup(value: boolean): void {
    this.addRemoveBodyClass(value);

    this.showProductDetailPopup = value;

    this.GeneralFunction()
    this.HistoryaParitVar = null
  }

  showHideMenu(value: boolean): void {
    this.burgerMenu = value;

    if (value) {
      this.headerAbsolute = value;
      this.burgerMenuNoScroll = value;
      this.scrollType = this.scrollTypes.Up;
    } else {
      setTimeout(() => {
        this.headerAbsolute = value;
        this.burgerMenuNoScroll = value;
      }, 1000);
    }
  }

  scrollTo(id: string, position?): void {
    const item = document.getElementById(id);
    const itemOffsetTop = item.offsetTop;

    if (itemOffsetTop !== this.offsetTop) {
      item.scrollIntoView({ behavior: 'smooth', block: position ? position : 'start' });

      this.offsetTop = itemOffsetTop;
    }
  }

  showHideLogoutPopup(value: boolean): void {
    this.showLogoutPopup = value;
  }

  showHideAddPopup(value: boolean): void {
    this.addRemoveBodyClass(value);
    this.showHideProductDetailPopup(!value);
    this.MinAlertChangePrice = false
    this.MinAlertChangeDiscount = false

    this.showAddPopup = value;
  }

  public DohotParitPop = false
  public HistoryaParitPop = false

  public DohotParit(ProductId) {
    if (this.DohotParitPop === false) {
      if (this.HistoryaParitVar === null) {

        this._ss.GetAllHistoryaParitClientService(ProductId).subscribe({
          next: res => {

            this.HistoryaParitVar = res
            this.HistoryaParitVar = this.HistoryaParitVar.recordset

            // setTimeout(() => {

            //   this.rightSideOfTableHistoriyaOrDohot.nativeElement.scrollIntoView()
            // }, 10)

          }, error: err => {

          }
        }
        )

      }
      this.DohotParitPop = true
    } else {

      this.DohotParitPop = false
    }
  }

  @ViewChild('historyaTableStart') rightSideOfTableHistoriyaOrDohot: ElementRef<HTMLTableCellElement>

  public HistoryaParitVar = null
  public HistoryaParit(ProductId) {


    if (this.HistoryaParitPop === false) {
      if (this.HistoryaParitVar === null) {

        this._ss.GetAllHistoryaParitClientService(ProductId).subscribe({
          next: res => {


            this.HistoryaParitVar = res
            this.HistoryaParitVar = this.HistoryaParitVar.recordset
            setTimeout(() => {

              this.rightSideOfTableHistoriyaOrDohot.nativeElement.scrollIntoView()
            }, 10)

          }, error: err => {

          }
        }
        )

      } else {
        setTimeout(() => {

          this.rightSideOfTableHistoriyaOrDohot.nativeElement.scrollIntoView()
        }, 10)
      }

      this.HistoryaParitPop = true
    } else {

      this.HistoryaParitPop = false
    }
  }

  //=====================================================================================================================================================================================================================================================================>
  public CalculaterPop = false
  public CalculaterPopClose() {
    this.CalculaterPop = false
  }

  public CalculaterPopOpen() {
    this.CalculaterPop = true
  }
  currentNumber = '0';
  firstOperand = null;
  operator = null;
  waitForSecondNumber = false;
  public getNumber(v: string) {

    if (this.waitForSecondNumber) {
      this.currentNumber = v;
      this.waitForSecondNumber = false;
    } else {
      this.currentNumber === '0' ? this.currentNumber = v : this.currentNumber += v;

    }
  }
  getDecimal() {
    if (!this.currentNumber.includes('.')) {
      this.currentNumber += '.';
    }
  }
  private doCalculation(op, secondOp) {
    switch (op) {
      case '+':
        return this.firstOperand += secondOp;
      case '-':
        return this.firstOperand -= secondOp;
      case '*':
        return this.firstOperand *= secondOp;
      case '/':
        return this.firstOperand /= secondOp;
      case '=':
        return secondOp;
    }
  }
  public getOperation(op: string) {

    if (this.firstOperand === null) {
      this.firstOperand = Number(this.currentNumber);

    } else if (this.operator) {
      const result = this.doCalculation(this.operator, Number(this.currentNumber))
      this.currentNumber = String(result);
      this.firstOperand = result;
    }
    this.operator = op;
    this.waitForSecondNumber = true;

  }
  public clear() {
    this.currentNumber = '0';
    this.firstOperand = null;
    this.operator = null;
    this.waitForSecondNumber = false;
  }

  public getBorderColor(ap: any) {

    let color;

    if (ap.TeudaPackQuantity > 0 || ap.TeudaQuantity > 0 || ap.TeudaBonusQuantity > 0) {
      color = "#38D88B"
    } else {
      color = ap.NumOfTimes ? 'blue' : (ap.IC || null);
      // Override color if sql says. Blue meaning any color other than red
      // Editted for zanlacolyahin - want purple
      if (this._ss.CustomerInformation.BlueOrRed == '1' && (ap.IC == 'red' || ap.IC == 'purple')) color = ap.IC
    }

    return { 'border-color': color }

  }

  public getSmallOver768CardStyleIfNoDetails(value: string) {
    // Customer 10123.1
    const areAllDetailsHidden = this._ss.CustomerInformation.SeeProductName === '1' && (this._ss.CustomerInformation.SeeBarcode === '1' || this._ss.CustomerInformation.SeeBarcode === '4') && this._ss.CustomerInformation.SeeProductId === '1'

    if (value === 'image') {
      const obj = {
        'max-width': areAllDetailsHidden ? '200px' : null,
        'max-height': areAllDetailsHidden ? '200px' : null,
        'width': areAllDetailsHidden ? null : '100px',
        'height': areAllDetailsHidden ? null : '100px',
        'margin': 'auto', 'display': 'flex', 'justify-content': 'center'
      }
      if (this._ss.CustomerInformation?.ShowProduct == '1' && this._ss.CustomerInformation.SeeProductId == '1' && this._ss.CustomerInformation.SeeBarcode == '1') {
        obj['width'] = '150px'
        obj['height'] = '180px'
      }

      return obj

    }

    if (value === 'info') return {
      'top': areAllDetailsHidden ? '30px' : '10px',
      'display': areAllDetailsHidden ? 'flex' : null,
      'flex-direction': areAllDetailsHidden ? 'column' : null,
      'align-items': areAllDetailsHidden ? 'center' : null,
      'justify-content': areAllDetailsHidden ? 'center' : null,
      'width': areAllDetailsHidden ? null : '99%',
      'margin': areAllDetailsHidden ? null : 'auto',
      'position': 'relative'
    }

    return null
  }
  public getMediumOver768CardStyleIfNoDetails() {
    // Customer 10123.1
    const areAllDetailsHidden = this._ss.CustomerInformation.SeeProductName === '1' && (this._ss.CustomerInformation.SeeBarcode === '1' || this._ss.CustomerInformation.SeeBarcode === '4') && this._ss.CustomerInformation.SeeProductId === '1'

    const obj = {
      'max-width': areAllDetailsHidden ? '300px' : null,
      'max-height': areAllDetailsHidden ? '300px' : null,
      'width': areAllDetailsHidden ? null : '150px',
      'height': areAllDetailsHidden ? null : '150px',
      'margin': 'auto', 'display': 'flex', 'justify-content': 'center'
    }

    if (this._ss.CustomerInformation?.ShowProduct === '2' || this._ss.CustomerInformation?.ShowProduct === '3') {
      obj['width'] = '200px'
      obj['height'] = '200px'
    }

    if (this._ss.CustomerInformation.ShowProduct === '5') {
      obj['width'] = '290px'
      obj['height'] = '215px'
    }

    if (this._ss.CustomerInformation.SeeBarcode === '1' && this._ss.CustomerInformation.SeeProductId === '1' && this._ss.CustomerInformation.SeeProductName != '1') {
      obj['width'] = '250px'
      obj['height'] = '250px'

      if (this._ss.CustomerInformation.ShowProduct === '4') {
        obj['width'] = '290px'
        obj['height'] = '300px'
      }
    }


    return obj

  }

  determineInputType() {

    const searchOpt = this.form.controls['SearchOptions']
    const inputNumeric = this._ss.CustomerInformation?.InputBarcodeNumeric

    return (searchOpt.value == 'Barcode' && (inputNumeric == '1' || inputNumeric == '3')) || (searchOpt.value == 'Code' && (inputNumeric == '2' || inputNumeric == '3')) ? 'number' : 'text'
  }

  handleTeudaNum() {

    //TODO refactor after 613.3
    const isTeudaNumAlreadyExisting = this.AllOrder.find(ord => ord?.TeudaNum)

    if (isTeudaNumAlreadyExisting) {
      this.AllOrder[this.AllOrder.length - 1].TeudaNum = isTeudaNumAlreadyExisting.TeudaNum
    } else {
      const TeudaNum = new Date().getTime() + "000" + this._ss.AgentIdConnected
      this.AllOrder.forEach(ord => { ord.TeudaNum = TeudaNum })
    }
  }

  handleTeudaCreateDate() {
    //TODO refactor after 613.3
    const isCreateDateAlreadyExisting = this.AllOrder.find(ord => ord?.TeudaCreateDate)

    if (isCreateDateAlreadyExisting) {
      this.AllOrder[this.AllOrder.length - 1].TeudaCreateDate = isCreateDateAlreadyExisting.TeudaCreateDate
    } else {
      const TeudaCreateDate = new Date().toISOString()
      this.AllOrder.forEach(ord => { ord.TeudaCreateDate = TeudaCreateDate })

    }
  }

  preventContextAndDownload(e:PointerEvent|MouseEvent){
    // alert('triggers context event')
    if (!('share' in navigator)){

      const a = document.createElement('a')
      a.href = (e.srcElement as HTMLImageElement).currentSrc
      a.download = ''
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
    }
  }

  handleGetDataURLForImageDownload(src,filename){

    const image = new Image();
    image.crossOrigin = 'Anonymous';

    image.onload = function(){

      const canvas = document.createElement('canvas'),
      context = canvas.getContext('2d');

      canvas.height = this['naturalHeight'];
      canvas.width = this['naturalWidth'];
      context.drawImage((this as HTMLImageElement), 0, 0);
      const dataURL = canvas.toDataURL('image/jpeg'),
            a = document.createElement('a')
      a.href = dataURL
      a.download = filename+'.jpg'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
   };

   image.src = src;
  }
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
}
