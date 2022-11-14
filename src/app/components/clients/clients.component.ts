import { Component, OnInit, HostListener, OnDestroy, ViewChild } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { CdkVirtualScrollViewport } from '@angular/cdk/scrolling';
import { compress, decompress } from 'lz-string';
import { debounceTime, distinctUntilChanged, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-clients',
  templateUrl: './clients.component.html',
  styleUrls: ['./clients.component.scss']
})
export class ClientsComponent implements OnInit, OnDestroy {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) { }

  public form: FormGroup
  public AllClients = []
  public AllClientsSearch
  public DocsType = [
    { "DocType": 11, "DocTypeName": "הזמנה", "DocParams": 0, "DocAllowB2B": 0, "DocMustWrtRemark": 0, "DocHidePrice": 0, "DocUpdateStock": 0, "DocCheckStock": 0, "DocCheckMinPrice": 0, "DocPs": 1, "DocVS": 0 },
    { "DocType": 1, "DocTypeName": "חשבונית", "DocParams": 0, "DocAllowB2B": 0, "DocMustWrtRemark": 0, "DocHidePrice": 0, "DocUpdateStock": 0, "DocCheckStock": 0, "DocCheckMinPrice": 0, "DocPs": 0, "DocVS": 1 },
    { "DocType": 3, "DocTypeName": "חשבונית זיכוי", "DocParams": 0, "DocAllowB2B": 0, "DocMustWrtRemark": 0, "DocHidePrice": 0, "DocUpdateStock": 0, "DocCheckStock": 0, "DocCheckMinPrice": 0, "DocPs": 0, "DocVS": 1 },
    { "DocType": 4, "DocTypeName": "ת.משלוח", "DocParams": 0, "DocAllowB2B": 0, "DocMustWrtRemark": 0, "DocHidePrice": 0, "DocUpdateStock": 0, "DocCheckStock": 0, "DocCheckMinPrice": 0, "DocPs": 0, "DocVS": 1 },
    { "DocType": 5, "DocTypeName": "ת.החזרה", "DocParams": 0, "DocAllowB2B": 0, "DocMustWrtRemark": 0, "DocHidePrice": 0, "DocUpdateStock": 0, "DocCheckStock": 0, "DocCheckMinPrice": 0, "DocPs": 0, "DocVS": 1 },
    { "DocType": 7, "DocTypeName": "הצעת מחיר", "DocParams": 0, "DocAllowB2B": 0, "DocMustWrtRemark": 0, "DocHidePrice": 0, "DocUpdateStock": 0, "DocCheckStock": 0, "DocCheckMinPrice": 0, "DocPs": 1, "DocVS": 0 },
    { "DocType": 74, "DocTypeName": "החזרה על תנאי", "DocParams": 0, "DocAllowB2B": 0, "DocMustWrtRemark": 0, "DocHidePrice": 0, "DocUpdateStock": 0, "DocCheckStock": 0, "DocCheckMinPrice": 0, "DocPs": 1, "DocVS": 0 },
    { "DocType": 22, "DocTypeName": "הזמנה B2B", "DocParams": 0, "DocAllowB2B": 1, "DocMustWrtRemark": 0, "DocHidePrice": 0, "DocUpdateStock": 0, "DocCheckStock": 0, "DocCheckMinPrice": 0, "DocPs": 0, "DocVS": 0 }]
  public AllProducts
  public Loading = false
  public Date = new Date()
  public Status
  public SearchErrorPop = false
  public OrderTypeList = false
  public shopFilterPop = false

  public ItemExtraOne = []

  public SearchStyleHelp

  public HasMultipleCompanys
  public online

  public CustCity = []
  public CustCitySearch

  public Datetwo

  public datedate = ""
  public datetime = ""

  public showSortPopupSanen = false

  public CityCheckedArray = []

  public AllOpenTeudaArray = []

  public AAABBB = []

  public DateUpdate = new Date()

  public Datee

  public Admin

  public NavigateToClientSection = null

  public ShowSapakim = false

  public AllDocTypesSave

  public ShirionProducts

  public AllProductsPricess

  public SpecPriceSs

  public LoadingClient = false

  public AllHovotHeaders

  public ManualUpdate = "false"
  public Updating = "false"

  public AllUpdatesArray = []

  public windowWidth

  public WorkOfflineShow = false
  public WorkOnLineShow = true
  public ConfirmOffline = false

  public PendingBikor
  public FinishBikor
  public ShowKnisa = false
  public ShowExit = false

  cityHolderSet = new Set()

  shouldClearCitySortButtonAppear = false;

  destroy$ = new Subject<void>()

  @ViewChild(CdkVirtualScrollViewport) virtualScroll: CdkVirtualScrollViewport;

  ngOnInit(): void {



    if (localStorage.getItem('AllClients') === null) {
      alert("אנא עדכן נתונים")
      this.router.navigate(['home'])
    } else {

      if (this._ss.CompanyNum === null) {
        this._ss.CompanyNum = 1
      }

      //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
      if (this._ss.CustomerInformation === null) {
        if (localStorage.getItem("CustomerInformation") !== null) {
          this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
          this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
        }
      }
      //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

      this.online = window.navigator.onLine;
      this.windowWidth = window.innerWidth;

      // if (this._ss.CustomerInformation?.CustNum == '19998'){
      //   localStorage.clear()
      //   alert('חברה חסומה')
      //   this.router.navigate(['login'])
      //   location.reload()
      // }

      if (localStorage.getItem("work") !== null) {
        this.WorkOnLineShow = false
        this.WorkOfflineShow = true
      }

      if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {

        if (localStorage.getItem("Updating") === null) {

          if (localStorage.getItem('SpecPriceSs') !== null && localStorage.getItem('AllProductsPricess') !== null && this._ss.AllProductsPricess === null && this._ss.AllProductsInfo === null) {

            this._ss.AllProductsPricess = decompress(localStorage.getItem('AllProductsPricess'))
            this._ss.AllProductsPricess = JSON.parse(this._ss.AllProductsPricess)

            this._ss.AllProductsInfo = decompress(localStorage.getItem('SpecPriceSs'))
            this._ss.AllProductsInfo = JSON.parse(this._ss.AllProductsInfo)
          }

          if (localStorage.getItem('_ss.FilterMigvan') !== null) {

            this._ss.FilterMigvan = decompress(localStorage.getItem('_ss.FilterMigvan'))
            this._ss.FilterMigvan = JSON.parse(this._ss.FilterMigvan)

          } else {

            this._ss.FilterMigvan = []

          }

          if (localStorage.getItem('_ss.Mehironim') !== null) {

            this._ss.Mehironim = decompress(localStorage.getItem('_ss.Mehironim'))
            this._ss.Mehironim = JSON.parse(this._ss.Mehironim)

          } else {

            this._ss.Mehironim = []

          }

          if (localStorage.getItem('AllProducts') !== null) {

            this._ss.ProductCompany = decompress(localStorage.getItem('AllProducts'))
            this._ss.ProductCompany = JSON.parse(this._ss.ProductCompany)

          }

        }

        const docTypeFromLS = localStorage.getItem('AllDocTypesSave')

        if (docTypeFromLS) {
          this.AllDocTypesSave = decompress(docTypeFromLS)
          this.AllDocTypesSave = JSON.parse(this.AllDocTypesSave)
        }

        if (localStorage.getItem("Admin") !== null) {
          // if (this._ss?.CustomerInformation?.CustNum == '30000'){
          //   this.Admin = true
          // }
          this.Admin = localStorage.getItem("Admin")
        }

        if (localStorage.getItem("ManualUpdate") !== null) {
          this.ManualUpdate = localStorage.getItem("ManualUpdate")
        }

        if (localStorage.getItem("Updating") !== null) {
          this.Updating = localStorage.getItem("Updating")
        }

        if (localStorage.getItem("CustNum") !== null) {
          this._ss.CustNum = localStorage.getItem("CustNum")
        }

        this.PendingBikor = []
        if (localStorage.getItem('PendingBikor') !== null) {

          this.PendingBikor = localStorage.getItem('PendingBikor')
          this.PendingBikor = JSON.parse(this.PendingBikor)

          if (this.PendingBikor.length > 0) {
            this.ShowKnisa = true
          }

        }

        this.FinishBikor = []
        if (localStorage.getItem('FinishBikor') !== null) {

          this.FinishBikor = localStorage.getItem('FinishBikor')
          this.FinishBikor = JSON.parse(this.FinishBikor)

          if (this.FinishBikor.length > 0) {
            this.ShowExit = true
          }

        }

        if (this._ss.CustNum === '11111') {
          this.ShowSapakim = true
        }

        this.online = window.navigator.onLine;

        this.SupplyDateTeuda = this.Date.toISOString().toString().slice(0, 10)
        if (localStorage.getItem("lastupdate") !== null) {
          this.Datetwo = localStorage.getItem("lastupdate")
          this.Datetwo = JSON.parse(this.Datetwo)
          this.datedate = this.Date.toString().slice(0, 10)
          this.datetime = this.Date.toString().slice(11, 20)
          if (this.Datetwo.toString().slice(0, 10) !== this.Date.toISOString().toString().slice(0, 10)) {

            this.router.navigate(['home'])

          } else {
            if (localStorage.getItem("Updating") === null) {
              if (this.online === true) {
                if (localStorage.getItem("refresh") !== null) {
                  this.Datee = localStorage.getItem("refresh")
                  this.Datee = JSON.parse(this.Datee)

                  if (this.Datee.toString().slice(0, 13) !== this.DateUpdate.toISOString().toString().slice(0, 13)) {
                    localStorage.setItem("refresh", JSON.stringify(this.Date.toISOString()))

                    if (this._ss.CustNum === '10143' || this._ss.CustomerInformation.CustChangeCss6 === '1') {
                      localStorage.setItem("lastupdate", '0')
                      localStorage.setItem("ManualUpdate", "true")
                    }

                    // window.location.reload()

                  }
                }
              }
            }
          }
        } else {
          this.router.navigate(['home'])
        }

        this.form = this._fb.group({
          ClientSearch: ["", Validators.required],
          CitySearch: ["", Validators.required],
          MaslulDate: ["", Validators.required],
        })

        window.scrollTo(0, 0);

        if (localStorage.getItem("SearchStyle") !== null) {

          this.SearchStyleHelp = localStorage.getItem("SearchStyle")
          this._ss.SearchStyle = JSON.parse(this.SearchStyleHelp)

        }

        // if(this._ss.OneClientInfo !== null){
        //   this._ss.ClientForRETURN = this._ss.OneClientInfo.ClientId

        // }else{
        //   localStorage.removeItem('NavigateToClientSection')
        // }
        this._ss.AutoMoveHovot = 0
        this._ss.AllMismachimClient = null
        this._ss.OneClientInfo = null
        this._ss.OneClientInfoDebt = null
        this._ss.DocTypeName = null
        this._ss.DocType = null
        this._ss.AllOrdersDetailsClient = null
        this._ss.SpecPriceSs = null
        this._ss.VCust = null
        this._ss.BackFromClientCard = false
        this._ss.FromProductsToDohot = false
        this._ss.MivzaA = null
        this._ss.DocTypeShrion = null
        this._ss.NoObligoCheck = 0
        this._ss.CheckMinPrice = 0
        this._ss.HearaNewOrder1 = ""
        this._ss.HearaNewOrder2 = ""
        this._ss.HearaNewOrder3 = ""
        this._ss.HearaNewOrder4 = ""
        this._ss.HearotHeadForTeuda = null
        this._ss.BackToProductsFromTeuda = null
        this._ss.ParamBitzoimClientCard = null

        this._ss.UserNameConnected = localStorage.getItem('UserName')
        this._ss.AgentIdConnected = localStorage.getItem('AgentId')

        this.HasMultipleCompanys = localStorage.getItem("HasMultipleCompanys")

        this.AllClientsSearch = decompress(localStorage.getItem('AllClients'))
        this.AllClientsSearch = JSON.parse(this.AllClientsSearch)

        for (let x = 0; x < this.AllClientsSearch.length; x++) {

          this.AllClientsSearch[x].Azmana = false
          this.AllClientsSearch[x].Ahzara = false
          this.AllClientsSearch[x].Azaha = false
          this.AllClientsSearch[x].Knisa = "false"
          this.AllClientsSearch[x].Exit = "false"
        }

        if (this.HasMultipleCompanys === "2" && this._ss.AllClientsTwoCompanys.length !== 0) {

          this.AllClientsSearch = this._ss.AllClientsTwoCompanys

          for (let x = 0; x < this.AllClientsSearch.length; x++) {

            this.AllClientsSearch[x].Azmana = false
            this.AllClientsSearch[x].Ahzara = false
            this.AllClientsSearch[x].Azaha = false
            this.AllClientsSearch[x].Knisa = "false"
            this.AllClientsSearch[x].Exit = "false"
          }

        }

        if (this.HasMultipleCompanys === "2" && this._ss.AllClientsTwoCompanys.length === 0) {

          this.router.navigate(['home'])

        }

        if (this.AllClientsSearch !== undefined && this.AllClientsSearch !== "undefined" && this.AllClientsSearch !== null) {

          if (this._ss.AllClientsHold !== null) {

            for (let x = 0; x < this._ss.AllClientsHold.length; x++) {
              this._ss.AllClientsHold[x].Azmana = false
              this._ss.AllClientsHold[x].Ahzara = false
              this._ss.AllClientsHold[x].Azaha = false
              this._ss.AllClientsHold[x].Knisa = "false"
              this._ss.AllClientsHold[x].Exit = "false"
            }

            for (let x = 0; x < this._ss.AllClientsHold.length; x++) {

              for (let y = 0; y < this.PendingBikor.length; y++) {
                if (this.PendingBikor[y].Knisa === this._ss.AllClientsHold[x].ClientId) {
                  this._ss.AllClientsHold[x].Knisa = "true"
                  this.ShowKnisa = true
                }
              }
              for (let y = 0; y < this.FinishBikor.length; y++) {
                if (this.FinishBikor[y].Exit === this._ss.AllClientsHold[x].ClientId) {
                  this._ss.AllClientsHold[x].Exit = "true"
                }
              }

              this.AllClients.push(this._ss.AllClientsHold[x])
            }

          } else {

            for (let x = 0; x < this.AllClientsSearch.length; x++) {

              for (let y = 0; y < this.PendingBikor.length; y++) {
                if (this.PendingBikor[y].Knisa === this.AllClientsSearch[x].ClientId) {
                  this.AllClientsSearch[x].Knisa = "true"
                  this.ShowKnisa = true
                }
              }
              for (let y = 0; y < this.FinishBikor.length; y++) {
                if (this.FinishBikor[y].Exit === this.AllClientsSearch[x].ClientId) {
                  this.AllClientsSearch[x].Exit = "true"
                }
              }

              this.AllClients.push(this.AllClientsSearch[x])

            }

          }

          setTimeout(() => {

            //
            const selectedIndex = this.AllClients.findIndex(elem => elem.ClientId === this._ss.ClientForRETURN);
            if (selectedIndex > -1) {
              this.virtualScroll.scrollToIndex(selectedIndex - 1);
            }
            //
            // if(document.getElementById("border"+this._ss.ClientForRETURN)!==null&&document.getElementById("border"+this._ss.ClientForRETURN)!==undefined){
            //   var elmnt = document.getElementById("border"+this._ss.ClientForRETURN);
            //   elmnt.scrollIntoView({block: "center"});
            // }
            // document.getElementById('clientsearch').focus()
            this.GeneralFunction()
          }, 101);

          //
          for (let x = 0; x < this.AllClientsSearch.length; x++) {
            if (this.AllClientsSearch[x].CustCity) {
              this.cityHolderSet.add(this.AllClientsSearch[x].CustCity)
            }
            // if (this.AllClientsSearch[x].CustCity !== null) {
            //   let data = this.CustCity.find(ob => ob.CustCity === this.AllClientsSearch[x].CustCity);
            //   if (data === undefined) {
            //     this.CustCity.push(this.AllClientsSearch[x])
            //   }
            // }
          }

          console.log(this.AllClientsSearch)


          this.CustCitySearch = this.CustCity = [...this.cityHolderSet]

          // console.log(this.CustCitySearch)
          // this.CustCitySearch = this.CustCity
          //

          this.form.controls['CitySearch'].valueChanges.pipe(debounceTime(100), distinctUntilChanged(), takeUntil(this.destroy$)).subscribe(val => {
            this.CustCity = val
              ? this.CustCitySearch.filter(city => city.toLowerCase().includes(val.toLowerCase()))
              : [...this.CustCitySearch].sort((a) => (this.CityCheckedArray.map(c => c.City).includes(a) ? -1 : 1))

            // console.log(this.CityCheckedArray)
            // this.shouldClearCitySortButtonAppear = Boolean(val)

            // if (this.form.controls['CitySearch'].value === "" || this.form.controls['CitySearch'].value.length === 0) {
            //   for (let x = 0; x < this.CustCitySearch.length; x++) {
            //     if (this.CustCity.length < 1000) {
            //       this.CustCity.push(this.CustCitySearch[x])
            //     }
            //   }
            // }
            setTimeout(() => {

              for (let x = 0; x < this.CityCheckedArray.length; x++) {
                if (document.getElementById(this.CityCheckedArray[x].City) !== null) {

                  document.getElementById(this.CityCheckedArray[x].City).classList.add('city-check-checked')

                }
              }

            }, 150);
          })

        } else {
          this.router.navigate(['home'])
        }

        if (this.Updating !== "false") {

          localStorage.removeItem("ManualUpdate")
          localStorage.removeItem("Updating")
          localStorage.removeItem("SelectHearot")

          this.Loading = true

          if (this.ManualUpdate !== "false") {

            this.Status = "מעדכן מוצרים..."
            this._ss.GetAllProducts().subscribe({
              next: res => {

                // this.Status = "...מייד מסיימים"
                this.AllProducts = res
                this.AllProducts = this.AllProducts.recordset

                localStorage.setItem('AllProducts', compress(JSON.stringify(this.AllProducts)));
                localStorage.setItem("lastupdate", JSON.stringify(this.Date.toISOString()))
                localStorage.setItem("refresh", JSON.stringify(this.Date.toISOString()))

                this.Status = "מעדכן סוגי תעודות..."
                this._ss.GetDoTypePerClientAll().subscribe({
                  next: res => {

                    this.DocTypePerClient = []
                    this.AllDocTypesSave = res
                    this.AllDocTypesSave = this._ss.allDoctypeNames = this.AllDocTypesSave.recordset

                    for (let x = 0; x < this.AllDocTypesSave.length; x++) {
                      this.AllDocTypesSave[x].Show = 1
                    }

                    localStorage.setItem('AllDocTypesSave', compress(JSON.stringify(this.AllDocTypesSave)));


                    this.Status = "מעדכן פרטים נוספים..."
                    this._ss.GetCustInfo(this._ss.CustomerInformation.CustNum).subscribe(
                      res => {

                        this._ss.CustomerInformation = res
                        this._ss.CustomerInformation = this._ss.CustomerInformation.recordset

                        if (this._ss.CustomerInformation.length === 0) {

                        } else {
                          this._ss.CustomerInformation = this._ss.CustomerInformation[0]
                          localStorage.setItem('CustomerInformation', compress(JSON.stringify(this._ss.CustomerInformation)));
                        }

                        this.Status = "מעדכן מחירונים..."
                        this._ss.GetPricesNew().subscribe(
                          res => {

                            this._ss.Mehironim = res
                            this._ss.Mehironim = this._ss.Mehironim.recordset

                            localStorage.setItem('_ss.Mehironim', compress(JSON.stringify(this._ss.Mehironim)));


                            this.Status = "מעדכן מגוונים..."
                            this._ss.GetMigvanFilterNew().subscribe(
                              res => {

                                this._ss.FilterMigvan = res
                                this._ss.FilterMigvan = this._ss.FilterMigvan.recordset

                                localStorage.setItem('_ss.FilterMigvan', compress(JSON.stringify(this._ss.FilterMigvan)));

                                this.Status = "מעדכן מסלולים..."
                                this._ss.GetMaslol().subscribe(
                                  res => {

                                    this.AllClients = []
                                    this.Maslul = res
                                    this.Maslul = this.Maslul.recordset

                                    localStorage.setItem('Maslul', compress(JSON.stringify(this.Maslul)));

                                    this.Status = "מעדכן הנחות..."
                                    this._ss.GetGroupDiscounts().subscribe({
                                      next: (res: any) => {

                                        this._ss.allGroupDiscounts = []
                                        this._ss.allGroupDiscounts = res.recordset


                                        localStorage.setItem('allGroupDiscounts', compress(JSON.stringify(this._ss.allGroupDiscounts)));

                                        this.Status = "מעדכן הערות..."
                                        this._ss.GetHearotForTeuda().subscribe({
                                          next: (res: any) => {

                                            this._ss.HearotHeadForTeuda = []
                                            this._ss.HearotHeadForTeuda = res.recordset


                                            localStorage.setItem('hearot', JSON.stringify(this._ss.HearotHeadForTeuda));

                                            this.Status = "מעדכן הערות..."
                                            this._ss.SelectHearot(this._ss.CompanyNum).subscribe({
                                              next: (res: any) => {

                                                this._ss.selectHearotForTeuda = []
                                                this._ss.selectHearotForTeuda = res.recordset


                                                localStorage.setItem('SelectHearot', JSON.stringify(this._ss.selectHearotForTeuda));

                                                this.Status = "מייד מסיימים..."
                                                setTimeout(() => {
                                                  if (this._ss.isMovingToDohot) {
                                                    this.router.navigate(['dohot'])
                                                    return
                                                  }
                                                  window.location.reload()
                                                }, 2000);

                                              }, error: err => {
                                                this.Status = "מייד מסיימים..."
                                                setTimeout(() => {
                                                  if (this._ss.isMovingToDohot) {
                                                    this.router.navigate(['dohot'])
                                                    return
                                                  }
                                                  window.location.reload()
                                                }, 2000);
                                              }
                                            }
                                            )

                                          }, error: err => {
                                            this.Status = "מייד מסיימים..."
                                            setTimeout(() => {
                                              if (this._ss.isMovingToDohot) {
                                                this.router.navigate(['dohot'])
                                                return
                                              }
                                              window.location.reload()
                                            }, 2000);
                                          }
                                        }
                                        )

                                      }, error: err => {
                                        this.Status = "מייד מסיימים..."
                                        setTimeout(() => {
                                          if (this._ss.isMovingToDohot) {
                                            this.router.navigate(['dohot'])
                                            return
                                          }
                                          window.location.reload()
                                        }, 2000);
                                      }
                                    }
                                    )

                                  }, err => {
                                    this.Status = "מייד מסיימים..."
                                    setTimeout(() => {
                                      if (this._ss.isMovingToDohot) {
                                        this.router.navigate(['dohot'])
                                        return
                                      }
                                      window.location.reload()
                                    }, 2000);
                                  }
                                )

                              }, err => {
                                this.Status = "מייד מסיימים..."
                                setTimeout(() => {
                                  if (this._ss.isMovingToDohot) {
                                    this.router.navigate(['dohot'])
                                    return
                                  }
                                  window.location.reload()
                                }, 2000);
                              }

                            )

                          }, err => {
                            this.Status = "מייד מסיימים..."
                            setTimeout(() => {
                              if (this._ss.isMovingToDohot) {
                                this.router.navigate(['dohot'])
                                return
                              }
                              window.location.reload()
                            }, 2000);
                          }

                        )

                      }, err => {
                        this.Status = "מייד מסיימים..."
                        setTimeout(() => {
                          if (this._ss.isMovingToDohot) {
                            this.router.navigate(['dohot'])
                            return
                          }
                          window.location.reload()
                        }, 2000);
                      }

                    )

                  }, error: err => {
                    this.Status = "מייד מסיימים..."
                    setTimeout(() => {
                      if (this._ss.isMovingToDohot) {
                        this.router.navigate(['dohot'])
                        return
                      }
                      window.location.reload()
                    }, 2000);
                  }
                }
                )

              }, error: err => {
                alert("תקלה בשרת, לא עודכנו מוצרים חדשים");
                setTimeout(() => {
                  if (this._ss.isMovingToDohot) {
                    this.router.navigate(['dohot'])
                    return
                  }
                  window.location.reload()
                }, 2000);
              }
            }
            )

          } else {

            localStorage.removeItem("DailyOrder")
            localStorage.removeItem('FinishBikor')
            localStorage.removeItem('LocalSaveTrucksSent')

            this.Status = "מעדכן מוצרים..."

            setTimeout(() => {
              this._ss.GetAllProducts().subscribe(
                res => {

                  this.AllProducts = res
                  this.AllProducts = this.AllProducts.recordset

                  localStorage.setItem('AllProducts', compress(JSON.stringify(this.AllProducts)));
                  localStorage.setItem("lastupdate", JSON.stringify(this.Date.toISOString()))
                  localStorage.setItem("refresh", JSON.stringify(this.Date.toISOString()))

                  this.Status = "מעדכן חובות לקוחות..."
                  this._ss.GetAllClientsInfoDebt().subscribe(
                    res => {

                      this.AllHovotHeaders = res
                      this.AllHovotHeaders = this.AllHovotHeaders.recordset

                      localStorage.setItem('AllHovotHeaders', compress(JSON.stringify(this.AllHovotHeaders)));

                      this.Status = "מעדכן מוצרי לקוחות..."
                      this._ss.GetAllPricesAll().subscribe(
                        res => {

                          this.SpecPriceSs = res
                          this.SpecPriceSs = this.SpecPriceSs.recordset

                          localStorage.setItem('SpecPriceSs', compress(JSON.stringify(this.SpecPriceSs)));

                          this.Status = "מעדכן מחירים..."

                          this._ss.GetAllProductsandpricesnew().subscribe(
                            res => {

                              this.AllProductsPricess = res
                              this.AllProductsPricess = this.AllProductsPricess.recordset

                              localStorage.setItem('AllProductsPricess', compress(JSON.stringify(this.AllProductsPricess)));

                              this.Status = "מעדכן שריונים..."
                              this._ss.GetAllPricesShirionAll().subscribe(
                                res => {

                                  this.ShirionProducts = res
                                  this.ShirionProducts = this.ShirionProducts.recordset

                                  localStorage.setItem('ShirionProducts', compress(JSON.stringify(this.ShirionProducts)));


                                  this.Status = "מעדכן סוגי תעודות..."
                                  this._ss.GetDoTypePerClientAll().subscribe(
                                    res => {

                                      this.DocTypePerClient = []
                                      this.AllDocTypesSave = res
                                      this.AllDocTypesSave = this.AllDocTypesSave.recordset

                                      for (let x = 0; x < this.AllDocTypesSave.length; x++) {
                                        this.AllDocTypesSave[x].Show = 1
                                      }

                                      localStorage.setItem('AllDocTypesSave', compress(JSON.stringify(this.AllDocTypesSave)));


                                      this.Status = "מעדכן מחירונים..."
                                      this._ss.GetPricesNew().subscribe(
                                        res => {

                                          this._ss.Mehironim = res
                                          this._ss.Mehironim = this._ss.Mehironim.recordset

                                          localStorage.setItem('_ss.Mehironim', compress(JSON.stringify(this._ss.Mehironim)));

                                          this.Status = "מעדכן מגוונים..."
                                          this._ss.GetMigvanFilterNew().subscribe(
                                            res => {

                                              this._ss.FilterMigvan = res
                                              this._ss.FilterMigvan = this._ss.FilterMigvan.recordset

                                              localStorage.setItem('_ss.FilterMigvan', compress(JSON.stringify(this._ss.FilterMigvan)));

                                              this.Status = "מעדכן מסלולים..."
                                              this._ss.GetMaslol().subscribe(
                                                res => {

                                                  this.AllClients = []
                                                  this.Maslul = res
                                                  this.Maslul = this.Maslul.recordset

                                                  localStorage.setItem('Maslul', compress(JSON.stringify(this.Maslul)));

                                                  this.Status = "מעדכן הנחות..."
                                                  this._ss.GetGroupDiscounts().subscribe({
                                                    next: (res: any) => {

                                                      this._ss.allGroupDiscounts = []
                                                      this._ss.allGroupDiscounts = res.recordset


                                                      localStorage.setItem('allGroupDiscounts', compress(JSON.stringify(this._ss.allGroupDiscounts)));

                                                      this.Status = "מעדכן הערות..."
                                                      this._ss.GetHearotForTeuda().subscribe({
                                                        next: (res: any) => {

                                                          this._ss.HearotHeadForTeuda = []
                                                          this._ss.HearotHeadForTeuda = res.recordset


                                                          localStorage.setItem('hearot', JSON.stringify(this._ss.HearotHeadForTeuda));

                                                          this.Status = "מעדכן הערות..."
                                                          this._ss.SelectHearot(this._ss.CompanyNum).subscribe({
                                                            next: (res: any) => {

                                                              this._ss.selectHearotForTeuda = []
                                                              this._ss.selectHearotForTeuda = res.recordset


                                                              localStorage.setItem('SelectHearot', JSON.stringify(this._ss.selectHearotForTeuda));

                                                              this.Status = "מייד מסיימים..."
                                                              setTimeout(() => {
                                                                if (this._ss.isMovingToDohot) {
                                                                  this.router.navigate(['dohot'])
                                                                  return
                                                                }
                                                                window.location.reload()
                                                              }, 2000);

                                                            }, error: err => {
                                                              this.Status = "מייד מסיימים..."
                                                              setTimeout(() => {
                                                                if (this._ss.isMovingToDohot) {
                                                                  this.router.navigate(['dohot'])
                                                                  return
                                                                }
                                                                window.location.reload()
                                                              }, 2000);
                                                            }
                                                          }
                                                          )

                                                        }, error: err => {
                                                          this.Status = "מייד מסיימים..."
                                                          setTimeout(() => {
                                                            if (this._ss.isMovingToDohot) {
                                                              this.router.navigate(['dohot'])
                                                              return
                                                            }
                                                            window.location.reload()
                                                          }, 2000);
                                                        }
                                                      }
                                                      )

                                                    }, error: err => {
                                                      this.Status = "מייד מסיימים..."
                                                      setTimeout(() => {
                                                        if (this._ss.isMovingToDohot) {
                                                          this.router.navigate(['dohot'])
                                                          return
                                                        }
                                                        window.location.reload()
                                                      }, 2000);
                                                    }
                                                  }
                                                  )

                                                }, err => {
                                                  this.Status = "מייד מסיימים..."
                                                  setTimeout(() => {
                                                    if (this._ss.isMovingToDohot) {
                                                      this.router.navigate(['dohot'])
                                                      return
                                                    }
                                                    window.location.reload()
                                                  }, 2000);
                                                }
                                              )

                                            }, err => {
                                              this.Status = "מייד מסיימים..."
                                              setTimeout(() => {
                                                if (this._ss.isMovingToDohot) {
                                                  this.router.navigate(['dohot'])
                                                  return
                                                }
                                                window.location.reload()
                                              }, 2000);
                                            }
                                          )
                                        }, err => {
                                          this.Status = "מייד מסיימים..."
                                          setTimeout(() => {
                                            if (this._ss.isMovingToDohot) {
                                              this.router.navigate(['dohot'])
                                              return
                                            }
                                            window.location.reload()
                                          }, 2000);
                                        }
                                      )

                                    }, err => {
                                      this.Status = "מייד מסיימים..."
                                      setTimeout(() => {
                                        if (this._ss.isMovingToDohot) {
                                          this.router.navigate(['dohot'])
                                          return
                                        }
                                        window.location.reload()
                                      }, 2000);
                                    }

                                  )
                                }, err => {
                                  this.Status = "מייד מסיימים..."
                                  setTimeout(() => {
                                    if (this._ss.isMovingToDohot) {
                                      this.router.navigate(['dohot'])
                                      return
                                    }
                                    window.location.reload()
                                  }, 2000);
                                }
                              )
                            }, err => {
                              this.Status = "מייד מסיימים..."
                              setTimeout(() => {
                                if (this._ss.isMovingToDohot) {
                                  this.router.navigate(['dohot'])
                                  return
                                }
                                window.location.reload()
                              }, 2000);
                            }
                          )
                        }, err => {
                          this.Status = "מייד מסיימים..."
                          setTimeout(() => {
                            if (this._ss.isMovingToDohot) {
                              this.router.navigate(['dohot'])
                              return
                            }
                            window.location.reload()
                          }, 2000);
                        }
                      )


                    }, err => {
                      this.Status = "מייד מסיימים..."
                      setTimeout(() => {
                        if (this._ss.isMovingToDohot) {
                          this.router.navigate(['dohot'])
                          return
                        }
                        window.location.reload()
                      }, 2000);
                    }
                  )

                }, err => {
                  alert("תקלה בשרת, לא עודכנו מוצרים חדשים");
                  setTimeout(() => {
                    if (this._ss.isMovingToDohot) {
                      this.router.navigate(['dohot'])
                      return
                    }
                    window.location.reload()
                  }, 2000);
                }
              )

            }, 1000);

          }

        }

      } else {
        this.router.navigate(['login'])
      }

      for (let x = 0; x < this.AllClientsSearch.length; x++) {

        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '11' + this.AllClientsSearch[x].company) !== null) {
          this._ss.OneClientInfo = this.AllClientsSearch[x]
          this.AllOpenTeudaArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה", TypeNum: 11, ClientId: this.AllClientsSearch[x].ClientId, company: this.AllClientsSearch[x].company })
        }

        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '170' + this.AllClientsSearch[x].company) !== null) {
          this._ss.OneClientInfo = this.AllClientsSearch[x]
          this.AllOpenTeudaArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה", TypeNum: 170, ClientId: this.AllClientsSearch[x].ClientId, company: this.AllClientsSearch[x].company })
        }
        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '171' + this.AllClientsSearch[x].company) !== null) {
          this._ss.OneClientInfo = this.AllClientsSearch[x]
          this.AllOpenTeudaArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה", TypeNum: 171, ClientId: this.AllClientsSearch[x].ClientId, company: this.AllClientsSearch[x].company })
        }
        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '172' + this.AllClientsSearch[x].company) !== null) {
          this._ss.OneClientInfo = this.AllClientsSearch[x]
          this.AllOpenTeudaArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה", TypeNum: 172, ClientId: this.AllClientsSearch[x].ClientId, company: this.AllClientsSearch[x].company })
        }
        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '7' + this.AllClientsSearch[x].company) !== null) {
          this._ss.OneClientInfo = this.AllClientsSearch[x]
          this.AllOpenTeudaArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הצעת מחיר", TypeNum: 7, ClientId: this.AllClientsSearch[x].ClientId, company: this.AllClientsSearch[x].company })
        }
        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '74' + this.AllClientsSearch[x].company) !== null) {
          this._ss.OneClientInfo = this.AllClientsSearch[x]
          this.AllOpenTeudaArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "ת. החזרה", TypeNum: 74, ClientId: this.AllClientsSearch[x].ClientId, company: this.AllClientsSearch[x].company })
        }
        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '88' + this.AllClientsSearch[x].company) !== null) {
          this._ss.OneClientInfo = this.AllClientsSearch[x]
          this.AllOpenTeudaArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה משריון", TypeNum: 88, ClientId: this.AllClientsSearch[x].ClientId, company: this.AllClientsSearch[x].company })
        }
      }

      if (this.Admin === 'b2b' && this.AllClients[0].AO === 1 && this.Updating === "false"){

        setTimeout(() => {
          this.AllProducts = decompress(localStorage.getItem('AllProducts'))
          this.AllProducts = JSON.parse(this.AllProducts)

          for (let x = 0; x < this.AllProducts.length; x++) {
            if (this.AllProducts[x].ItemExtra1 !== null) {
              let data = this.ItemExtraOne.find(ob => ob.ItemExtra1 === this.AllProducts[x].ItemExtra1);
              if (data === undefined && this.AllProducts[x].ItemExtra1.length > 1) {
                this.ItemExtraOne.push(this.AllProducts[x])
              }
            }
          }

          this._ss.ItemExtra = this.ItemExtraOne

          setTimeout(() => {

                this._ss.OneClientInfo = this.AllClients[0]

            this._ss.ClientForRETURN = this._ss.OneClientInfo.ClientId

              this._ss.DocTypeName = "הזמנה"
              this._ss.DocType = 11
              this._ss.DocTypeShrion = 0


            this._ss.AllClientsHold = this.AllClients
            this.LoadingClient = true
            setTimeout(() => {
              this.router.navigate(['products'])
            }, 100);
          }, 100);
        }, 10);

      }

    }

    // ! ONINIT ENDS
  }
  // ! ONINIT ENDS

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()
  }
  //==========================================================================================================================================================>
  public Sapakim() {

    this.showHideMenu(false)
    this.AllClients = []

    for (let x = 0; x < this.AllClientsSearch.length; x++) {
      if (this.AllClientsSearch[x].DocType === 17) {
        this.AllClients.push(this.AllClientsSearch[x])
      }
    }

    setTimeout(() => {
      this.GeneralFunction()
    }, 1000);

  }

  public KnisaToday() {

    this.showHideMenu(false)
    this.AllClients = []

    for (let x = 0; x < this.AllClientsSearch.length; x++) {
      if (this.AllClientsSearch[x].Knisa === 'true') {
        this.AllClients.push(this.AllClientsSearch[x])
      }
    }

    setTimeout(() => {
      this.GeneralFunction()
    }, 1000);

  }

  public ExitToday() {

    this.showHideMenu(false)
    this.AllClients = []

    for (let x = 0; x < this.AllClientsSearch.length; x++) {
      if (this.AllClientsSearch[x].Exit === 'true') {
        this.AllClients.push(this.AllClientsSearch[x])
      }
    }

    setTimeout(() => {
      this.GeneralFunction()
    }, 1000);

  }

  public SentTodayVar
  public SentTodayPop = false
  public SentTodayPopSecond = false
  public SecondOrderSentToday = []
  public SecondOrderSentTodayTwo = []

  public SentToday() {

    this.SentTodayPop = true

    if (localStorage.getItem('DailyOrder') !== null) {

      this.SentTodayVar = localStorage.getItem('DailyOrder')
      this.SentTodayVar = JSON.parse(this.SentTodayVar)

    }
  }

  public SentTodayOne(TeudaNum) {
    this.SecondOrderSentTodayTwo = []
    this.SecondOrderSentToday = []
    this.SentTodayPopSecond = true
    for (let x = 0; x < this.SentTodayVar.length; x++) {
      if (this.SentTodayVar[x].Order[0].TeudaNum === TeudaNum) {
        this.SecondOrderSentToday.push(this.SentTodayVar[x].Order)
        for (let y = 0; y < this.SentTodayVar[x].Order.length; y++) {

          this.SecondOrderSentTodayTwo.push(this.SentTodayVar[x].Order[y])

        }

        break;
      }
    }

  }

  public CloseSentTodayPop() {
    this.SentTodayPop = false
  }

  public CloseSentTodayPopSecondPop() {
    this.SentTodayPopSecond = false
  }
  //==========================================================================================================================================================>
  public MoveToDailyReport() {

    this.router.navigate(['dailyreport'])

  }

  public MoveToDohot() {

    this.router.navigate(['dohot'])

  }

  public BackToHome() {
    this.router.navigate(['home'])
  }

  //==========================================================================================================================================================>
  public OpenOrder
  public GeneralFunction() {

    this.OpenOrder = []

    setTimeout(() => {
      for (let x = 0; x < this.AllClients.length; x++) {

        if (localStorage.getItem("AllOrder" + this.AllClients[x].ClientId + "88" + this.AllClients[x].company) !== null || localStorage.getItem("AllOrder" + this.AllClients[x].ClientId + "11" + this.AllClients[x].company) !== null || localStorage.getItem("AllOrder" + this.AllClients[x].ClientId + "170" + this.AllClients[x].company) !== null || localStorage.getItem("AllOrder" + this.AllClients[x].ClientId + "171" + this.AllClients[x].company) !== null || localStorage.getItem("AllOrder" + this.AllClients[x].ClientId + "172" + this.AllClients[x].company) !== null) {
          this.AllClients[x].Azmana = true
        }
        if (localStorage.getItem("AllOrder" + this.AllClients[x].ClientId + "7" + this.AllClients[x].company) !== null) {
          this.AllClients[x].Azaha = true
        }
        if (localStorage.getItem("AllOrder" + this.AllClients[x].ClientId + "74" + this.AllClients[x].company) !== null) {
          this.AllClients[x].Ahzara = true
        }
      }

    }, 200);

  }
  //==========================================================================================================================================================>
  show: { [key: number]: boolean } = {};

  public indexClose = null

  openSelect(index: number) {

    this.show[index] = !this.show[index]

  }

  openSelectClose(index: number) {

    this.show[index] = false;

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
  // public SearchCity() {

  //   this.CustCity = []

  //   if (this.form.controls['CitySearch'].value === "" || this.form.controls['CitySearch'].value.length === 0) {
  //     for (let x = 0; x < this.CustCitySearch.length; x++) {
  //       if (this.CustCity.length < 1000) {
  //         this.CustCity.push(this.CustCitySearch[x])
  //       }
  //     }
  //   }
  //   if (this.form.controls['CitySearch'].value.length === 1) {
  //     for (let x = 0; x < this.CustCitySearch.length; x++) {
  //       if (this.CustCitySearch[x].CustCity.toString().slice(0, 1) === this.form.controls['CitySearch'].value.toString().slice(0, 1)
  //       ) {
  //         this.CustCity.push(this.CustCitySearch[x])
  //       }
  //     }
  //   }
  //   if (this.form.controls['CitySearch'].value.length === 2) {
  //     for (let x = 0; x < this.CustCitySearch.length; x++) {
  //       if (this.CustCitySearch[x].CustCity.toString().slice(0, 2) === this.form.controls['CitySearch'].value.toString().slice(0, 2)
  //       ) {
  //         this.CustCity.push(this.CustCitySearch[x])
  //       }
  //     }
  //   }
  //   if (this.form.controls['CitySearch'].value.length === 3) {
  //     for (let x = 0; x < this.CustCitySearch.length; x++) {
  //       if (this.CustCitySearch[x].CustCity.toString().slice(0, 3) === this.form.controls['CitySearch'].value.toString().slice(0, 3)
  //       ) {
  //         this.CustCity.push(this.CustCitySearch[x])
  //       }
  //     }
  //   }
  //   if (this.form.controls['CitySearch'].value.length === 4) {
  //     for (let x = 0; x < this.CustCitySearch.length; x++) {
  //       if (this.CustCitySearch[x].CustCity.toString().slice(0, 4) === this.form.controls['CitySearch'].value.toString().slice(0, 4)
  //       ) {
  //         this.CustCity.push(this.CustCitySearch[x])
  //       }
  //     }
  //   }
  //   if (this.form.controls['CitySearch'].value.length === 5) {
  //     for (let x = 0; x < this.CustCitySearch.length; x++) {
  //       if (this.CustCitySearch[x].CustCity.toString().slice(0, 5) === this.form.controls['CitySearch'].value.toString().slice(0, 5)
  //       ) {
  //         this.CustCity.push(this.CustCitySearch[x])
  //       }
  //     }
  //   }
  //   if (this.form.controls['CitySearch'].value.length === 6) {
  //     for (let x = 0; x < this.CustCitySearch.length; x++) {
  //       if (this.CustCitySearch[x].CustCity.toString().slice(0, 6) === this.form.controls['CitySearch'].value.toString().slice(0, 6)
  //       ) {
  //         this.CustCity.push(this.CustCitySearch[x])
  //       }
  //     }
  //   }
  //   if (this.form.controls['CitySearch'].value.length === 7) {
  //     for (let x = 0; x < this.CustCitySearch.length; x++) {
  //       if (this.CustCitySearch[x].CustCity.toString().slice(0, 7) === this.form.controls['CitySearch'].value.toString().slice(0, 7)
  //       ) {
  //         this.CustCity.push(this.CustCitySearch[x])
  //       }
  //     }
  //   }
  //   if (this.form.controls['CitySearch'].value.length === 8) {
  //     for (let x = 0; x < this.CustCitySearch.length; x++) {
  //       if (this.CustCitySearch[x].CustCity.toString().slice(0, 8) === this.form.controls['CitySearch'].value.toString().slice(0, 8)
  //       ) {
  //         this.CustCity.push(this.CustCitySearch[x])
  //       }
  //     }
  //   }

  //   setTimeout(() => {

  //     for (let x = 0; x < this.CityCheckedArray.length; x++) {
  //       if (document.getElementById(this.CityCheckedArray[x].City) !== null) {

  //         document.getElementById(this.CityCheckedArray[x].City).style.backgroundColor = "#38D88B";

  //       }
  //     }

  //   }, 150);

  // }
  //==========================================================================================================================================================>
  public Sanen() {

    this.showSortPopupSanen = true
    setTimeout(() => {
      document.querySelector('.order-popup.order-popup_sort.popup__content').classList.add('open')
    }, 100)
    this.CustCity = [...this.CustCitySearch].sort((a) => (this.CityCheckedArray.map(c => c.City).includes(a) ? -1 : 1))
    setTimeout(() => {


      for (let x = 0; x < this.CityCheckedArray.length; x++) {
        if (document.getElementById(this.CityCheckedArray[x].City) !== null) {

          document.getElementById(this.CityCheckedArray[x].City).classList.add('city-check-checked')

        }
      }
    }, 150);

  }

  public CloseSanen() {


    document.querySelector(".order-popup.order-popup_sort.popup__content").classList.remove('open')
    setTimeout(() => {

      this.showSortPopupSanen = false
    }, 380)

    this.form.controls['CitySearch'].reset()

  }

  public CityChecked(City) {

    let data = this.CityCheckedArray.find(ob => ob.City === City);

    if (data === undefined) {

      this.CityCheckedArray.push({ City: City })

      document.getElementById(City).classList.add('city-check-checked')

    } else {

      this.CityCheckedArray.splice(this.CityCheckedArray.indexOf(this.CityCheckedArray.find(ob => ob.City === City)), 1);
      document.getElementById(City).classList.remove('city-check-checked')

    }

    // this.shouldClearCitySortButtonAppear = !!this.CityCheckedArray.length

    setTimeout(() => {

      if (!this.CityCheckedArray.length) {
        this.AllClients = this.HovotOn ? this.AllClientsHelpSort : this.AllClientsSearch
        this.shouldClearCitySortButtonAppear = false
      } else {

        this.shouldClearCitySortButtonAppear = true

        this.AllClients = []

        if (this.HovotOn === false) {

          for (let x = 0; x < this.CityCheckedArray.length; x++) {
            for (let y = 0; y < this.AllClientsSearch.length; y++) {
              if (this.CityCheckedArray[x].City === this.AllClientsSearch[y].CustCity) {
                this.AllClients.push(this.AllClientsSearch[y])
              }
            }
          }

        } else {

          for (let x = 0; x < this.CityCheckedArray.length; x++) {
            for (let y = 0; y < this.AllClientsHelpSort.length; y++) {
              if (this.CityCheckedArray[x].City === this.AllClientsHelpSort[y].CustCity) {
                this.AllClients.push(this.AllClientsHelpSort[y])
              }
            }
          }
        }

      }

    }, 100);

    setTimeout(() => {

      this.GeneralFunction()

    }, 100);

  }
  //==========================================================================================================================================================>

  public Maslul

  public MaslulPickPop = false

  public maslol() {

    this.MaslulPickPop = false

    if (this.form.controls['MaslulDate'].value === "" || this.form.controls['MaslulDate'].value === null) {

      if (localStorage.getItem('Maslul') !== null) {
        this.AllClients = []
        this.Maslul = decompress(localStorage.getItem('Maslul'))
        this.Maslul = JSON.parse(this.Maslul)

        for (let x = 0; x < this.Maslul.length; x++) {

          for (let y = 0; y < this.AllClientsSearch.length; y++) {

            if (this.Maslul[x].cm === this._ss.CompanyNum && this.Maslul[x].cl === this.AllClientsSearch[y].ClientId && this.Maslul[x].dt.toString().slice(0, 10) === this.Date.toISOString().toString().slice(0, 10)) {
              this.AllClients.push(this.AllClientsSearch[y])

            }

          }

        }

        setTimeout(() => {
          this.GeneralFunction()
        }, 1000);

      } else {

        this._ss.GetMaslol().subscribe(
          res => {

            this.AllClients = []
            this.Maslul = res
            this.Maslul = this.Maslul.recordset

            localStorage.setItem('Maslul', compress(JSON.stringify(this.Maslul)));

            for (let x = 0; x < this.Maslul.length; x++) {

              for (let y = 0; y < this.AllClientsSearch.length; y++) {

                if (this.Maslul[x].cm === this._ss.CompanyNum && this.Maslul[x].cl === this.AllClientsSearch[y].ClientId && this.Maslul[x].dt.toString().slice(0, 10) === this.Date.toISOString().toString().slice(0, 10)) {

                  this.AllClients.push(this.AllClientsSearch[y])
                }

              }

            }

            setTimeout(() => {
              this.GeneralFunction()
            }, 1000);

          }
        )

      }

    } else {

      if (localStorage.getItem('Maslul') !== null) {
        this.AllClients = []
        this.Maslul = decompress(localStorage.getItem('Maslul'))
        this.Maslul = JSON.parse(this.Maslul)

        for (let x = 0; x < this.Maslul.length; x++) {

          for (let y = 0; y < this.AllClientsSearch.length; y++) {

            if (this.Maslul[x].cm === this._ss.CompanyNum && this.Maslul[x].cl === this.AllClientsSearch[y].ClientId && this.Maslul[x].dt.toString().slice(0, 10) === this.form.controls['MaslulDate'].value) {
              this.AllClients.push(this.AllClientsSearch[y])

            }

          }

        }

        setTimeout(() => {
          this.form.controls['MaslulDate'].reset()
          this.GeneralFunction()
        }, 1000);

      } else {

        this._ss.GetMaslol().subscribe(
          res => {

            this.AllClients = []
            this.Maslul = res
            this.Maslul = this.Maslul.recordset

            localStorage.setItem('Maslul', compress(JSON.stringify(this.Maslul)));

            for (let x = 0; x < this.Maslul.length; x++) {

              for (let y = 0; y < this.AllClientsSearch.length; y++) {

                if (this.Maslul[x].cm === this._ss.CompanyNum && this.Maslul[x].cl === this.AllClientsSearch[y].ClientId && this.Maslul[x].dt.toString().slice(0, 10) === this.form.controls['MaslulDate'].value) {

                  this.AllClients.push(this.AllClientsSearch[y])
                }

              }

            }

            setTimeout(() => {
              this.form.controls['MaslulDate'].reset()
              this.GeneralFunction()
            }, 1000);

          }
        )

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

  public AskOfflineWork() {
    this.ConfirmOffline = true
  }

  public CancelPopWorkOffline() {
    this.ConfirmOffline = false
    this.showHideMenu(false)
  }

  public WorkOffline() {
    this.WorkOnLineShow = false
    this.WorkOfflineShow = true
    this.ConfirmOffline = false
    this.showHideMenu(false)
    localStorage.setItem("work", "1")
  }

  public WorkOnLine() {
    this.WorkOnLineShow = true
    this.WorkOfflineShow = false
    this.showHideMenu(false)
    localStorage.removeItem("work")

  }
  //==========================================================================================================================================================>
  public CustCityClicked(CustCity) {

    window.scrollTo(0, 0);

    this.AllClients = []

    for (let x = 0; x < this.AllClientsSearch.length; x++) {
      if (this.AllClientsSearch[x].CustCity === CustCity) {

        this.AllClients.push(this.AllClientsSearch[x])

      }
    }

    setTimeout(() => {

      this.GeneralFunction()

    }, 1000);


  }
  //==========================================================================================================================================================>
  public AllClientsHelpSort = []

  public HovotOn = false
  public ForHovotAll
  public HovotClients() {

    this._ss.AllClientsHoldSearch = "חיפוש"

    window.scrollTo(0, 0);

    // localStorage.setItem('NavigateToClientSection',JSON.stringify(1))

    this.AllClients = []
    this.AllClientsHelpSort = []

    for (let x = 0; x < this.AllClientsSearch.length; x++) {
      if (this.AllClientsSearch[x].COD > 0) {
        this.AllClientsHelpSort.push(this.AllClientsSearch[x])
      }
    }

    this.AllClientsHelpSort.sort(function (a, b) {
      return b.COD - a.COD;
    });

    for (let x = 0; x < this.AllClientsHelpSort.length; x++) {

      this.AllClients.push(this.AllClientsHelpSort[x])

    }

    this.HovotOn = true

    setTimeout(() => {

      this.GeneralFunction()

    }, 1000);

  }
  //==========================================================================================================================================================>
  public OpenTeudaType(ClientId) {

    this.shopFilterPop = true

    this.AllProducts = decompress(localStorage.getItem('AllProducts'))
    this.AllProducts = JSON.parse(this.AllProducts)

    for (let x = 0; x < this.AllProducts.length; x++) {
      if (this.AllProducts[x].ItemExtra1 !== null) {
        let data = this.ItemExtraOne.find(ob => ob.ItemExtra1 === this.AllProducts[x].ItemExtra1);
        if (data === undefined && this.AllProducts[x].ItemExtra1.length > 1) {
          this.ItemExtraOne.push(this.AllProducts[x])
        }
      }
    }

    this._ss.ItemExtra = this.ItemExtraOne

    for (let x = 0; x < this.AllClients.length; x++) {
      if (this.AllClients[x].ClientId === ClientId) {
        this._ss.OneClientInfo = this.AllClients[x]
        break;
      }
    }
    this._ss.ClientForRETURN = ClientId

  }

  public CloseTeudaType() {

    this.shopFilterPop = false

  }

  public MoveToProductsOrderType(DocType, DocName, DocTypeShrion, NoObligoCheck, CheckMinPrice, MustCustRem1, MustCustRem2, MustCustRem3, MustCustRem4) {

    this.shopFilterPop = false
    this.LoadingClient = true

    this._ss.Heara1 = MustCustRem1
    this._ss.Heara2 = MustCustRem2
    this._ss.Heara3 = MustCustRem3
    this._ss.Heara4 = MustCustRem4
    this._ss.NoObligoCheck = NoObligoCheck
    this._ss.DocTypeName = DocName
    this._ss.DocType = DocType
    this._ss.DocTypeShrion = DocTypeShrion
    this._ss.CheckMinPrice = CheckMinPrice

    this._ss.AllClientsHold = this.AllClients

    this.LoadingClient = true
    setTimeout(() => {
      this.router.navigate(['products'])
    }, 100);

  }
  //==========================================================================================================================================================>
  public Vardisplaylength7
  public Vardisplaylength11
  public Vardisplaylength74
  public Vardisplaylength170
  public Vardisplaylength171
  public Vardisplaylength172
  public VardisplaylengthHelp
  public DocTypePerClient

  public Hazaonvar
  public Ordonvar
  public Retonvar

  public MoveToProductsAzmana(ClientId, company, DocType, DocTypeName) {

    this.Vardisplaylength7 = []
    this.Vardisplaylength11 = []
    this.Vardisplaylength74 = []
    this.Vardisplaylength170 = []
    this.Vardisplaylength171 = []
    this.Vardisplaylength172 = []

    for (let x = 0; x < this.AllClients.length; x++) {
      if (this.AllClients[x].ClientId === ClientId) {
        this._ss.OneClientInfo = this.AllClients[x]
        break;
      }
    }
    this._ss.ClientForRETURN = ClientId

    if (this._ss.SpecPriceSs !== null) {
      alert("מצטערים ארעה שגיאה,אנא נסה שנית")
      window.location.reload()
    } else {

      if (this._ss.OneClientInfo.AO === 1 || this._ss.OneClientInfo.AM === 1) {

        //  this.LoadingClient = true

        setTimeout(() => {
          this.AllProducts = decompress(localStorage.getItem('AllProducts'))
          this.AllProducts = JSON.parse(this.AllProducts)

          for (let x = 0; x < this.AllProducts.length; x++) {
            if (this.AllProducts[x].ItemExtra1 !== null) {
              let data = this.ItemExtraOne.find(ob => ob.ItemExtra1 === this.AllProducts[x].ItemExtra1);
              if (data === undefined && this.AllProducts[x].ItemExtra1.length > 1) {
                this.ItemExtraOne.push(this.AllProducts[x])
              }
            }
          }

          this._ss.ItemExtra = this.ItemExtraOne

          setTimeout(() => {
            for (let x = 0; x < this.AllClients.length; x++) {
              if (this.AllClients[x].ClientId === ClientId) {
                this._ss.OneClientInfo = this.AllClients[x]
                break;
              }
            }
            this._ss.ClientForRETURN = ClientId

            if (this._ss.OneClientInfo.AO === 1) {
              this._ss.DocTypeName = "הזמנה"
              this._ss.DocType = 11
              this._ss.DocTypeShrion = 0
            }

            if (this._ss.OneClientInfo.AM === 1) {
              this._ss.DocTypeName = "הצעת מחיר"
              this._ss.DocType = 7
              this._ss.DocTypeShrion = 0
            }
            this._ss.AllClientsHold = this.AllClients
            this.LoadingClient = true
            setTimeout(() => {
              this.router.navigate(['products'])
            }, 100);
          }, 100);
        }, 10);

      } else {

        this.online = window.navigator.onLine;

        for (let x = 0; x < this.AllClients.length; x++) {
          if (this.AllClients[x].ClientId === ClientId) {
            this._ss.OneClientInfo = this.AllClients[x]
            break;
          }
        }
        this._ss.ClientForRETURN = ClientId

        if (DocType === 0) {

          this.shopFilterPop = true
          this.DocTypePerClient = []


          if (localStorage.getItem('AllDocTypesSave') !== null) {
            this.DocTypePerClient = []
            this.AllDocTypesSave = decompress(localStorage.getItem('AllDocTypesSave'))
            this.AllDocTypesSave = JSON.parse(this.AllDocTypesSave)

            for (let x = 0; x < this.AllDocTypesSave.length; x++) {
              if (this.AllDocTypesSave[x].Company === company && this.AllDocTypesSave[x].ClientID === ClientId) {
                this.DocTypePerClient.push(this.AllDocTypesSave[x])
              }
            }

            this.OpenTeudaType(ClientId)

            setTimeout(() => {
              if (localStorage.getItem("AllOrder" + ClientId + '88' + company) !== null) {
                if (document.getElementById("doc88") !== null) {
                  document.getElementById("doc88").style.color = "#38D88B"
                }

              }

              if (localStorage.getItem("AllOrder" + ClientId + '74' + company) !== null) {
                if (document.getElementById("doc74") !== null) {
                  document.getElementById("doc74").style.color = "red"
                }

                this.Vardisplaylength74 = localStorage.getItem("AllOrder" + ClientId + '74' + company)
                this.Vardisplaylength74 = JSON.parse(this.Vardisplaylength74)
                if (document.getElementById("numofitems74") !== null) {
                  document.getElementById("numofitems74").innerHTML = "[" + this.Vardisplaylength74.length + "]"
                }

              }

              if (localStorage.getItem("AllOrder" + ClientId + '11' + company) !== null) {
                if (document.getElementById("doc11") !== null) {
                  document.getElementById("doc11").style.color = "#38D88B"
                }

                this.Vardisplaylength11 = localStorage.getItem("AllOrder" + ClientId + '11' + company)
                this.Vardisplaylength11 = JSON.parse(this.Vardisplaylength11)
                if (document.getElementById("numofitems11") !== null) {
                  document.getElementById("numofitems11").innerHTML = "[" + this.Vardisplaylength11.length + "]"
                }

              }

              if (localStorage.getItem("AllOrder" + ClientId + '7' + company) !== null) {
                if (document.getElementById("doc7") !== null) {
                  document.getElementById("doc7").style.color = "blue"
                }

                this.Vardisplaylength7 = localStorage.getItem("AllOrder" + ClientId + '7' + company)
                this.Vardisplaylength7 = JSON.parse(this.Vardisplaylength7)
                if (document.getElementById("numofitems7") !== null) {
                  document.getElementById("numofitems7").innerHTML = "[" + this.Vardisplaylength7.length + "]"
                }

              }

              if (localStorage.getItem("AllOrder" + ClientId + '170' + company) !== null) {
                if (document.getElementById("doc170") !== null) {
                  document.getElementById("doc170").style.color = "#38D88B"
                }

                this.Vardisplaylength170 = localStorage.getItem("AllOrder" + ClientId + '170' + company)
                this.Vardisplaylength170 = JSON.parse(this.Vardisplaylength170)
                if (document.getElementById("numofitems170") !== null) {
                  document.getElementById("numofitems170").innerHTML = "[" + this.Vardisplaylength170.length + "]"
                }

              }
              if (localStorage.getItem("AllOrder" + ClientId + '171' + company) !== null) {
                if (document.getElementById("doc171") !== null) {
                  document.getElementById("doc171").style.color = "#38D88B"
                }

                this.Vardisplaylength171 = localStorage.getItem("AllOrder" + ClientId + '171' + company)
                this.Vardisplaylength171 = JSON.parse(this.Vardisplaylength171)
                if (document.getElementById("numofitems171") !== null) {
                  document.getElementById("numofitems171").innerHTML = "[" + this.Vardisplaylength171.length + "]"
                }

              }
              if (localStorage.getItem("AllOrder" + ClientId + '172' + company) !== null) {
                if (document.getElementById("doc172") !== null) {
                  document.getElementById("doc172").style.color = "#38D88B"
                }

                this.Vardisplaylength172 = localStorage.getItem("AllOrder" + ClientId + '172' + company)
                this.Vardisplaylength172 = JSON.parse(this.Vardisplaylength172)
                if (document.getElementById("numofitems172") !== null) {
                  document.getElementById("numofitems172").innerHTML = "[" + this.Vardisplaylength172.length + "]"
                }

              }

            }, 200);


          } else {

            this._ss.GetDoTypePerClientAll().subscribe(
              res => {

                this.DocTypePerClient = []
                this.AllDocTypesSave = res
                this.AllDocTypesSave = this.AllDocTypesSave.recordset

                for (let x = 0; x < this.AllDocTypesSave.length; x++) {
                  this.AllDocTypesSave[x].Show = 1
                }

                localStorage.setItem('AllDocTypesSave', compress(JSON.stringify(this.AllDocTypesSave)));

                for (let x = 0; x < this.AllDocTypesSave.length; x++) {

                  if (this.AllDocTypesSave[x].Company === company && this.AllDocTypesSave[x].ClientID === ClientId) {
                    this.DocTypePerClient.push(this.AllDocTypesSave[x])
                  }

                }

                this.OpenTeudaType(ClientId)

                setTimeout(() => {
                  if (localStorage.getItem("AllOrder" + ClientId + '88' + company) !== null) {
                    if (document.getElementById("doc88") !== null) {
                      document.getElementById("doc88").style.color = "#38D88B"
                    }

                  }

                  if (localStorage.getItem("AllOrder" + ClientId + '74' + company) !== null) {
                    if (document.getElementById("doc74") !== null) {
                      document.getElementById("doc74").style.color = "red"
                    }

                    this.Vardisplaylength74 = localStorage.getItem("AllOrder" + ClientId + '74' + company)
                    this.Vardisplaylength74 = JSON.parse(this.Vardisplaylength74)
                    if (document.getElementById("numofitems74") !== null) {
                      document.getElementById("numofitems74").innerHTML = "[" + this.Vardisplaylength74.length + "]"
                    }

                  }

                  if (localStorage.getItem("AllOrder" + ClientId + '11' + company) !== null) {
                    if (document.getElementById("doc11") !== null) {
                      document.getElementById("doc11").style.color = "#38D88B"
                    }

                    this.Vardisplaylength11 = localStorage.getItem("AllOrder" + ClientId + '11' + company)
                    this.Vardisplaylength11 = JSON.parse(this.Vardisplaylength11)
                    if (document.getElementById("numofitems11") !== null) {
                      document.getElementById("numofitems11").innerHTML = "[" + this.Vardisplaylength11.length + "]"
                    }

                  }

                  if (localStorage.getItem("AllOrder" + ClientId + '7' + company) !== null) {
                    if (document.getElementById("doc7") !== null) {
                      document.getElementById("doc7").style.color = "blue"
                    }

                    this.Vardisplaylength7 = localStorage.getItem("AllOrder" + ClientId + '7' + company)
                    this.Vardisplaylength7 = JSON.parse(this.Vardisplaylength7)
                    if (document.getElementById("numofitems7") !== null) {
                      document.getElementById("numofitems7").innerHTML = "[" + this.Vardisplaylength7.length + "]"
                    }

                  }

                  if (localStorage.getItem("AllOrder" + ClientId + '170' + company) !== null) {
                    if (document.getElementById("doc170") !== null) {
                      document.getElementById("doc170").style.color = "#38D88B"
                    }

                    this.Vardisplaylength170 = localStorage.getItem("AllOrder" + ClientId + '170' + company)
                    this.Vardisplaylength170 = JSON.parse(this.Vardisplaylength170)
                    if (document.getElementById("numofitems170") !== null) {
                      document.getElementById("numofitems170").innerHTML = "[" + this.Vardisplaylength170.length + "]"
                    }

                  }
                  if (localStorage.getItem("AllOrder" + ClientId + '171' + company) !== null) {
                    if (document.getElementById("doc171") !== null) {
                      document.getElementById("doc171").style.color = "#38D88B"
                    }

                    this.Vardisplaylength171 = localStorage.getItem("AllOrder" + ClientId + '171' + company)
                    this.Vardisplaylength171 = JSON.parse(this.Vardisplaylength171)
                    if (document.getElementById("numofitems171") !== null) {
                      document.getElementById("numofitems171").innerHTML = "[" + this.Vardisplaylength171.length + "]"
                    }

                  }
                  if (localStorage.getItem("AllOrder" + ClientId + '172' + company) !== null) {
                    if (document.getElementById("doc172") !== null) {
                      document.getElementById("doc172").style.color = "#38D88B"
                    }

                    this.Vardisplaylength172 = localStorage.getItem("AllOrder" + ClientId + '172' + company)
                    this.Vardisplaylength172 = JSON.parse(this.Vardisplaylength172)
                    if (document.getElementById("numofitems172") !== null) {
                      document.getElementById("numofitems172").innerHTML = "[" + this.Vardisplaylength172.length + "]"
                    }

                  }

                }, 200);

              }, err => {

                this._ss.GetDoTypePerClient(ClientId, company).subscribe(
                  res => {
                    this.DocTypePerClient = []
                    this.DocTypePerClient = res
                    this.DocTypePerClient = this.DocTypePerClient.recordset
                    for (let x = 0; x < this.DocTypePerClient.length; x++) {
                      this.DocTypePerClient[x].Show = 1
                    }

                    this.OpenTeudaType(ClientId)

                    setTimeout(() => {
                      if (localStorage.getItem("AllOrder" + ClientId + '88' + company) !== null) {
                        if (document.getElementById("doc88") !== null) {
                          document.getElementById("doc88").style.color = "#38D88B"
                        }

                      }

                      if (localStorage.getItem("AllOrder" + ClientId + '74' + company) !== null) {
                        if (document.getElementById("doc74") !== null) {
                          document.getElementById("doc74").style.color = "red"
                        }

                        this.Vardisplaylength74 = localStorage.getItem("AllOrder" + ClientId + '74' + company)
                        this.Vardisplaylength74 = JSON.parse(this.Vardisplaylength74)
                        if (document.getElementById("numofitems74") !== null) {
                          document.getElementById("numofitems74").innerHTML = "[" + this.Vardisplaylength74.length + "]"
                        }

                      }

                      if (localStorage.getItem("AllOrder" + ClientId + '11' + company) !== null) {
                        if (document.getElementById("doc11") !== null) {
                          document.getElementById("doc11").style.color = "#38D88B"
                        }

                        this.Vardisplaylength11 = localStorage.getItem("AllOrder" + ClientId + '11' + company)
                        this.Vardisplaylength11 = JSON.parse(this.Vardisplaylength11)
                        if (document.getElementById("numofitems11") !== null) {
                          document.getElementById("numofitems11").innerHTML = "[" + this.Vardisplaylength11.length + "]"
                        }

                      }

                      if (localStorage.getItem("AllOrder" + ClientId + '7' + company) !== null) {
                        if (document.getElementById("doc7") !== null) {
                          document.getElementById("doc7").style.color = "blue"
                        }

                        this.Vardisplaylength7 = localStorage.getItem("AllOrder" + ClientId + '7' + company)
                        this.Vardisplaylength7 = JSON.parse(this.Vardisplaylength7)
                        if (document.getElementById("numofitems7") !== null) {
                          document.getElementById("numofitems7").innerHTML = "[" + this.Vardisplaylength7.length + "]"
                        }

                      }

                      if (localStorage.getItem("AllOrder" + ClientId + '170' + company) !== null) {
                        if (document.getElementById("doc170") !== null) {
                          document.getElementById("doc170").style.color = "#38D88B"
                        }

                        this.Vardisplaylength170 = localStorage.getItem("AllOrder" + ClientId + '170' + company)
                        this.Vardisplaylength170 = JSON.parse(this.Vardisplaylength170)
                        if (document.getElementById("numofitems170") !== null) {
                          document.getElementById("numofitems170").innerHTML = "[" + this.Vardisplaylength170.length + "]"
                        }

                      }
                      if (localStorage.getItem("AllOrder" + ClientId + '171' + company) !== null) {
                        if (document.getElementById("doc171") !== null) {
                          document.getElementById("doc171").style.color = "#38D88B"
                        }

                        this.Vardisplaylength171 = localStorage.getItem("AllOrder" + ClientId + '171' + company)
                        this.Vardisplaylength171 = JSON.parse(this.Vardisplaylength171)
                        if (document.getElementById("numofitems171") !== null) {
                          document.getElementById("numofitems171").innerHTML = "[" + this.Vardisplaylength171.length + "]"
                        }

                      }
                      if (localStorage.getItem("AllOrder" + ClientId + '172' + company) !== null) {
                        if (document.getElementById("doc172") !== null) {
                          document.getElementById("doc172").style.color = "#38D88B"
                        }

                        this.Vardisplaylength172 = localStorage.getItem("AllOrder" + ClientId + '172' + company)
                        this.Vardisplaylength172 = JSON.parse(this.Vardisplaylength172)
                        if (document.getElementById("numofitems172") !== null) {
                          document.getElementById("numofitems172").innerHTML = "[" + this.Vardisplaylength172.length + "]"
                        }

                      }

                    }, 200);

                  }, err => {

                    this.DocTypePerClient = []

                    if (localStorage.getItem('hazaon') !== null) {

                      this.Hazaonvar = localStorage.getItem('hazaon')
                      this.Hazaonvar = JSON.parse(this.Hazaonvar)

                    } else {
                      this.Hazaonvar = 1
                    }

                    if (localStorage.getItem('ordon') !== null) {

                      this.Ordonvar = localStorage.getItem('ordon')
                      this.Ordonvar = JSON.parse(this.Ordonvar)

                    } else {
                      this.Ordonvar = 1
                    }

                    if (localStorage.getItem('reton') !== null) {

                      this.Retonvar = localStorage.getItem('reton')
                      this.Retonvar = JSON.parse(this.Retonvar)

                    } else {
                      this.Retonvar = 1
                    }

                    if (this.Ordonvar === 1) {
                      this.DocTypePerClient.push(

                        {
                          DocType: 11,
                          DocName: "הזמנה",
                          NoObligoCheck: 0,
                          Show: this.Ordonvar,
                          CheckMinPrice: 0
                        }

                      )
                    }

                    if (this.Retonvar === 1) {
                      this.DocTypePerClient.push(

                        {
                          DocType: 74,
                          DocName: "החזרה על תנאי",
                          NoObligoCheck: 0,
                          Show: this.Retonvar,
                          CheckMinPrice: 0
                        }

                      )
                    }

                    if (this.Hazaonvar === 1) {
                      this.DocTypePerClient.push(

                        {
                          DocType: 7,
                          DocName: "הצעת מחיר",
                          NoObligoCheck: 0,
                          Show: this.Hazaonvar,
                          CheckMinPrice: 0
                        }

                      )
                    }

                    this.OpenTeudaType(ClientId)

                    setTimeout(() => {
                      if (localStorage.getItem("AllOrder" + ClientId + '88' + company) !== null) {
                        if (document.getElementById("doc88") !== null) {
                          document.getElementById("doc88").style.color = "#38D88B"
                        }

                      }

                      if (localStorage.getItem("AllOrder" + ClientId + '74' + company) !== null) {
                        if (document.getElementById("doc74") !== null) {
                          document.getElementById("doc74").style.color = "red"
                        }

                        this.Vardisplaylength74 = localStorage.getItem("AllOrder" + ClientId + '74' + company)
                        this.Vardisplaylength74 = JSON.parse(this.Vardisplaylength74)
                        if (document.getElementById("numofitems74") !== null) {
                          document.getElementById("numofitems74").innerHTML = "[" + this.Vardisplaylength74.length + "]"
                        }

                      }

                      if (localStorage.getItem("AllOrder" + ClientId + '11' + company) !== null) {
                        if (document.getElementById("doc11") !== null) {
                          document.getElementById("doc11").style.color = "#38D88B"
                        }

                        this.Vardisplaylength11 = localStorage.getItem("AllOrder" + ClientId + '11' + company)
                        this.Vardisplaylength11 = JSON.parse(this.Vardisplaylength11)
                        if (document.getElementById("numofitems11") !== null) {
                          document.getElementById("numofitems11").innerHTML = "[" + this.Vardisplaylength11.length + "]"
                        }

                      }

                      if (localStorage.getItem("AllOrder" + ClientId + '7' + company) !== null) {
                        if (document.getElementById("doc7") !== null) {
                          document.getElementById("doc7").style.color = "blue"
                        }

                        this.Vardisplaylength7 = localStorage.getItem("AllOrder" + ClientId + '7' + company)
                        this.Vardisplaylength7 = JSON.parse(this.Vardisplaylength7)
                        if (document.getElementById("numofitems7") !== null) {
                          document.getElementById("numofitems7").innerHTML = "[" + this.Vardisplaylength7.length + "]"
                        }

                      }

                      if (localStorage.getItem("AllOrder" + ClientId + '170' + company) !== null) {
                        if (document.getElementById("doc170") !== null) {
                          document.getElementById("doc170").style.color = "#38D88B"
                        }

                        this.Vardisplaylength170 = localStorage.getItem("AllOrder" + ClientId + '170' + company)
                        this.Vardisplaylength170 = JSON.parse(this.Vardisplaylength170)
                        if (document.getElementById("numofitems170") !== null) {
                          document.getElementById("numofitems170").innerHTML = "[" + this.Vardisplaylength170.length + "]"
                        }

                      }
                      if (localStorage.getItem("AllOrder" + ClientId + '171' + company) !== null) {
                        if (document.getElementById("doc171") !== null) {
                          document.getElementById("doc171").style.color = "#38D88B"
                        }

                        this.Vardisplaylength171 = localStorage.getItem("AllOrder" + ClientId + '171' + company)
                        this.Vardisplaylength171 = JSON.parse(this.Vardisplaylength171)
                        if (document.getElementById("numofitems171") !== null) {
                          document.getElementById("numofitems171").innerHTML = "[" + this.Vardisplaylength171.length + "]"
                        }

                      }
                      if (localStorage.getItem("AllOrder" + ClientId + '172' + company) !== null) {
                        if (document.getElementById("doc172") !== null) {
                          document.getElementById("doc172").style.color = "#38D88B"
                        }

                        this.Vardisplaylength172 = localStorage.getItem("AllOrder" + ClientId + '172' + company)
                        this.Vardisplaylength172 = JSON.parse(this.Vardisplaylength172)
                        if (document.getElementById("numofitems172") !== null) {
                          document.getElementById("numofitems172").innerHTML = "[" + this.Vardisplaylength172.length + "]"
                        }

                      }

                    }, 200);
                  }
                )

              }
            )

          }
          // }

        } else {

          if (DocType === 0) {

            this.DocTypePerClient = []

            if (localStorage.getItem('hazaon') !== null) {

              this.Hazaonvar = localStorage.getItem('hazaon')
              this.Hazaonvar = JSON.parse(this.Hazaonvar)

            } else {
              this.Hazaonvar = 1
            }

            if (localStorage.getItem('ordon') !== null) {

              this.Ordonvar = localStorage.getItem('ordon')
              this.Ordonvar = JSON.parse(this.Ordonvar)

            } else {
              this.Ordonvar = 1
            }

            if (localStorage.getItem('reton') !== null) {

              this.Retonvar = localStorage.getItem('reton')
              this.Retonvar = JSON.parse(this.Retonvar)

            } else {
              this.Retonvar = 1
            }

            if (this.Ordonvar === 1) {
              this.DocTypePerClient.push(

                {
                  DocType: 11,
                  DocName: "הזמנה",
                  NoObligoCheck: 0,
                  Show: this.Ordonvar,
                  CheckMinPrice: 0
                }

              )
            }

            if (this.Retonvar === 1) {
              this.DocTypePerClient.push(

                {
                  DocType: 74,
                  DocName: "החזרה על תנאי",
                  NoObligoCheck: 0,
                  Show: this.Retonvar,
                  CheckMinPrice: 0
                }

              )
            }

            if (this.Hazaonvar === 1) {
              this.DocTypePerClient.push(

                {
                  DocType: 7,
                  DocName: "הצעת מחיר",
                  NoObligoCheck: 0,
                  Show: this.Hazaonvar,
                  CheckMinPrice: 0
                }

              )
            }

            this.OpenTeudaType(ClientId)

            setTimeout(() => {
              if (localStorage.getItem("AllOrder" + ClientId + '88' + company) !== null) {
                if (document.getElementById("doc88") !== null) {
                  document.getElementById("doc88").style.color = "#38D88B"
                }

              }

              if (localStorage.getItem("AllOrder" + ClientId + '74' + company) !== null) {
                if (document.getElementById("doc74") !== null) {
                  document.getElementById("doc74").style.color = "red"
                }

                this.Vardisplaylength74 = localStorage.getItem("AllOrder" + ClientId + '74' + company)
                this.Vardisplaylength74 = JSON.parse(this.Vardisplaylength74)
                if (document.getElementById("numofitems74") !== null) {
                  document.getElementById("numofitems74").innerHTML = "[" + this.Vardisplaylength74.length + "]"
                }

              }

              if (localStorage.getItem("AllOrder" + ClientId + '11' + company) !== null) {
                if (document.getElementById("doc11") !== null) {
                  document.getElementById("doc11").style.color = "#38D88B"
                }

                this.Vardisplaylength11 = localStorage.getItem("AllOrder" + ClientId + '11' + company)
                this.Vardisplaylength11 = JSON.parse(this.Vardisplaylength11)
                if (document.getElementById("numofitems11") !== null) {
                  document.getElementById("numofitems11").innerHTML = "[" + this.Vardisplaylength11.length + "]"
                }

              }

              if (localStorage.getItem("AllOrder" + ClientId + '7' + company) !== null) {
                if (document.getElementById("doc7") !== null) {
                  document.getElementById("doc7").style.color = "blue"
                }

                this.Vardisplaylength7 = localStorage.getItem("AllOrder" + ClientId + '7' + company)
                this.Vardisplaylength7 = JSON.parse(this.Vardisplaylength7)
                if (document.getElementById("numofitems7") !== null) {
                  document.getElementById("numofitems7").innerHTML = "[" + this.Vardisplaylength7.length + "]"
                }

              }

              if (localStorage.getItem("AllOrder" + ClientId + '170' + company) !== null) {
                if (document.getElementById("doc170") !== null) {
                  document.getElementById("doc170").style.color = "#38D88B"
                }

                this.Vardisplaylength170 = localStorage.getItem("AllOrder" + ClientId + '170' + company)
                this.Vardisplaylength170 = JSON.parse(this.Vardisplaylength170)
                if (document.getElementById("numofitems170") !== null) {
                  document.getElementById("numofitems170").innerHTML = "[" + this.Vardisplaylength170.length + "]"
                }

              }
              if (localStorage.getItem("AllOrder" + ClientId + '171' + company) !== null) {
                if (document.getElementById("doc171") !== null) {
                  document.getElementById("doc171").style.color = "#38D88B"
                }

                this.Vardisplaylength171 = localStorage.getItem("AllOrder" + ClientId + '171' + company)
                this.Vardisplaylength171 = JSON.parse(this.Vardisplaylength171)
                if (document.getElementById("numofitems171") !== null) {
                  document.getElementById("numofitems171").innerHTML = "[" + this.Vardisplaylength171.length + "]"
                }

              }
              if (localStorage.getItem("AllOrder" + ClientId + '172' + company) !== null) {
                if (document.getElementById("doc172") !== null) {
                  document.getElementById("doc172").style.color = "#38D88B"
                }

                this.Vardisplaylength172 = localStorage.getItem("AllOrder" + ClientId + '172' + company)
                this.Vardisplaylength172 = JSON.parse(this.Vardisplaylength172)
                if (document.getElementById("numofitems172") !== null) {
                  document.getElementById("numofitems172").innerHTML = "[" + this.Vardisplaylength172.length + "]"
                }

              }

            }, 200);

          } else {

            //  this.LoadingClient = true

            this.AllProducts = decompress(localStorage.getItem('AllProducts'))
            this.AllProducts = JSON.parse(this.AllProducts)

            for (let x = 0; x < this.AllProducts.length; x++) {
              if (this.AllProducts[x].ItemExtra1 !== null) {
                let data = this.ItemExtraOne.find(ob => ob.ItemExtra1 === this.AllProducts[x].ItemExtra1);
                if (data === undefined && this.AllProducts[x].ItemExtra1.length > 1) {
                  this.ItemExtraOne.push(this.AllProducts[x])
                }
              }
            }

            this._ss.ItemExtra = this.ItemExtraOne

            setTimeout(() => {
              for (let x = 0; x < this.AllClients.length; x++) {
                if (this.AllClients[x].ClientId === ClientId) {
                  this._ss.OneClientInfo = this.AllClients[x]
                  break;
                }
              }
              this._ss.ClientForRETURN = ClientId

              this._ss.DocTypeName = DocTypeName
              this._ss.DocType = DocType
              this._ss.DocTypeShrion = 0
              this._ss.AllClientsHold = this.AllClients
              this.LoadingClient = true
              setTimeout(() => {
                this.router.navigate(['products'])
              }, 100);
            }, 100);
          }

        }
      }

    }

  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  public MoveToProductsAhzara(ClientId) {

    if (this._ss.SpecPriceSs !== null) {
      alert("מצטערים ארעה שגיאה,אנא נסה שנית")
      window.location.reload()
    } else {

      this.AllProducts = decompress(localStorage.getItem('AllProducts'))
      this.AllProducts = JSON.parse(this.AllProducts)

      for (let x = 0; x < this.AllProducts.length; x++) {
        if (this.AllProducts[x].ItemExtra1 !== null) {
          let data = this.ItemExtraOne.find(ob => ob.ItemExtra1 === this.AllProducts[x].ItemExtra1);
          if (data === undefined && this.AllProducts[x].ItemExtra1.length > 1) {
            this.ItemExtraOne.push(this.AllProducts[x])
          }
        }
      }

      this._ss.ItemExtra = this.ItemExtraOne

      for (let x = 0; x < this.AllClients.length; x++) {
        if (this.AllClients[x].ClientId === ClientId) {
          this._ss.OneClientInfo = this.AllClients[x]
          break;
        }
      }
      this._ss.ClientForRETURN = ClientId

      this._ss.DocTypeName = "ת.החזרה"
      this._ss.DocType = 74
      this._ss.DocTypeShrion = 0
      this._ss.AllClientsHold = this.AllClients
      this.LoadingClient = true
      setTimeout(() => {
        this.router.navigate(['products'])
      }, 100);
    }


  }

  //==========================================================================================================================================================>
  public MoveToProductsShrion(ClientId) {

    this.AllProducts = decompress(localStorage.getItem('AllProducts'))
    this.AllProducts = JSON.parse(this.AllProducts)

    for (let x = 0; x < this.AllProducts.length; x++) {
      if (this.AllProducts[x].ItemExtra1 !== null) {
        let data = this.ItemExtraOne.find(ob => ob.ItemExtra1 === this.AllProducts[x].ItemExtra1);
        if (data === undefined) {
          this.ItemExtraOne.push(this.AllProducts[x])
        }
      }
    }

    this._ss.ItemExtra = this.ItemExtraOne

    for (let x = 0; x < this.AllClients.length; x++) {
      if (this.AllClients[x].ClientId === ClientId) {
        this._ss.OneClientInfo = this.AllClients[x]
        break;
      }
    }
    this._ss.ClientForRETURN = ClientId

    this._ss.DocTypeName = "הזמנה משריון"
    this._ss.DocType = 88
    this._ss.DocTypeShrion = 0
    this._ss.AllClientsHold = this.AllClients
    this.LoadingClient = true
    setTimeout(() => {
      this.router.navigate(['products'])
    }, 100);
  }

  //==========================================================================================================================================================>
  public MoveToClientCard(ClientId) {

    if (this._ss.SpecPriceSs !== null) {
      alert("מצטערים ארעה שגיאה,אנא נסה שנית")
      window.location.reload()
    } else {
      this.AllProducts = decompress(localStorage.getItem('AllProducts'))
      this.AllProducts = JSON.parse(this.AllProducts)

      for (let x = 0; x < this.AllProducts.length; x++) {
        if (this.AllProducts[x].ItemExtra1 !== null) {
          let data = this.ItemExtraOne.find(ob => ob.ItemExtra1 === this.AllProducts[x].ItemExtra1);
          if (data === undefined && this.AllProducts[x].ItemExtra1.length > 1) {
            this.ItemExtraOne.push(this.AllProducts[x])
          }
        }
      }

      this._ss.ItemExtra = this.ItemExtraOne

      for (let x = 0; x < this.AllClients.length; x++) {
        if (this.AllClients[x].ClientId === ClientId) {
          this._ss.OneClientInfo = this.AllClients[x]
          break;
        }
      }
      this._ss.ClientForRETURN = ClientId

      this._ss.AllClientsHold = this.AllClients
      this.router.navigate(['clientcard'])
    }

  }

  //==========================================================================================================================================================>
  public MoveToClientHovot(ClientId) {

    this._ss.AutoMoveHovot = 1

    if (this._ss.SpecPriceSs !== null) {
      alert("מצטערים ארעה שגיאה,אנא נסה שנית")
      window.location.reload()
    } else {
      this.AllProducts = decompress(localStorage.getItem('AllProducts'))
      this.AllProducts = JSON.parse(this.AllProducts)

      for (let x = 0; x < this.AllProducts.length; x++) {
        if (this.AllProducts[x].ItemExtra1 !== null) {
          let data = this.ItemExtraOne.find(ob => ob.ItemExtra1 === this.AllProducts[x].ItemExtra1);
          if (data === undefined && this.AllProducts[x].ItemExtra1.length > 1) {
            this.ItemExtraOne.push(this.AllProducts[x])
          }
        }
      }

      this._ss.ItemExtra = this.ItemExtraOne

      for (let x = 0; x < this.AllClients.length; x++) {
        if (this.AllClients[x].ClientId === ClientId) {
          this._ss.OneClientInfo = this.AllClients[x]
          break;
        }
      }
      this._ss.ClientForRETURN = ClientId

      this._ss.AllClientsHold = this.AllClients
      this.router.navigate(['clientcard'])
    }
  }
  //==========================================================================================================================================================>
  //NAVIGATIONS FUNCTIONS //BUTTOM
  //==========================================================================================================================================================>

  //==========================================================================================================================================================>
  //GENERAL FUNCTIONS //TOP
  //==========================================================================================================================================================>
  public ScrollUp() {
    window.scrollTo(0, 0);
    this.virtualScroll.scrollToIndex(0);
  }

  //==========================================================================================================================================================>


  //==========================================================================================================================================================>

  //==========================================================================================================================================================>
  //GENERAL FUNCTIONS //BUTTOM
  //==========================================================================================================================================================>

  //==========================================================================================================================================================>
  //ALL SEARCH CLIENT FUNCTIONS// TOP
  //==========================================================================================================================================================>
  public ClearClientSearch() {

    this._ss.AllClientsHoldSearch = "חיפוש"

    localStorage.removeItem('NavigateToClientSection')

    this.showSortPopupSanen && this.CityCheckedArray.forEach(ct => {

      const element = document.getElementById(ct.City)

      if (element !== null) {

        element.classList.remove('city-check-checked')

      }

    })

    this.shouldClearCitySortButtonAppear = false

    this.CustCity = this.CustCitySearch

    this.HovotOn = false
    this.AllClients = []
    this.CityCheckedArray = [];
    this.SearchErrorPop = false
    this.form.reset()
    for (let x = 0; x < this.AllClientsSearch.length; x++) {

      this.AllClients.push(this.AllClientsSearch[x])

    }

    const wasSortPopupOpenBeforeTimeout = this.showSortPopup

    setTimeout(() => {

      if (!wasSortPopupOpenBeforeTimeout) {
        document.getElementById('clientsearch').focus()
      }
      this.GeneralFunction()
    }, 1000);
  }
  //==========================================================================================================================================================>
  public SearchClient() {

    this._ss.AllClientsHoldSearch = this.form.controls['ClientSearch'].value

    this.HovotOn = false

    this.AllClients = []

    window.scrollTo(0, 0);
    this.virtualScroll.scrollToIndex(0);

    this.SearchErrorPop = false

    if (this.form.controls['ClientSearch'].value === "" || this.form.controls['ClientSearch'].value.length === 0) {
      this._ss.AllClientsHoldSearch = "חיפוש"
      for (let x = 0; x < this.AllClientsSearch.length; x++) {

        this.AllClients.push(this.AllClientsSearch[x])

      }
    }
    if (this.form.controls['ClientSearch'].value.length === 1) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 1) === this.form.controls['ClientSearch'].value.toString().slice(0, 1) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 1) === this.form.controls['ClientSearch'].value.toString().slice(0, 1)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length === 2) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, 2) === this.form.controls['ClientSearch'].value.toString().slice(0, 2) ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, 2) === this.form.controls['ClientSearch'].value.toString().slice(0, 2)
        ) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
      }
    }
    if (this.form.controls['ClientSearch'].value.length > 2) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        for (let z = 0; z < 50; z++) {
          if (this.AllClientsSearch[x].Client_Name.toString().slice(z, this.form.controls['ClientSearch'].value.length + z) === this.form.controls['ClientSearch'].value.toString().slice(0, this.form.controls['ClientSearch'].value.length) ||
            this.AllClientsSearch[x].ClientId.toString().slice(z, this.form.controls['ClientSearch'].value.length + z) === this.form.controls['ClientSearch'].value.toString().slice(0, this.form.controls['ClientSearch'].value.length) ||
            this.AllClientsSearch[x].CustCity.toString().slice(z, this.form.controls['ClientSearch'].value.length + z) === this.form.controls['ClientSearch'].value.toString().slice(0, this.form.controls['ClientSearch'].value.length)
          ) {
            let data = this.AllClients.find(ob => ob.ClientId === this.AllClientsSearch[x].ClientId);
            if (data === undefined) {
              this.AllClients.push(this.AllClientsSearch[x])
            }

          }
        }
      }
    }
    if (this.AllClients.length === 0) {
      this.SearchErrorPop = true
    }

    this.GeneralFunction()

  }
  //==========================================================================================================================================================>
  //ALL SEARCH CLIENT FUNCTIONS// BUTTOM
  //==========================================================================================================================================================>
  public OpenOrdersClients() {

    this._ss.AllClientsHoldSearch = "חיפוש"
    window.scrollTo(0, 0);
    this.AllClients = []
    for (let x = 0; x < this.AllClientsSearch.length; x++) {
      if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + "11" + this.AllClientsSearch[x].company) !== null ||
        localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + "170" + this.AllClientsSearch[x].company) !== null ||
        localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + "171" + this.AllClientsSearch[x].company) !== null ||
        localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + "172" + this.AllClientsSearch[x].company) !== null ||
        localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + "74" + this.AllClientsSearch[x].company) !== null ||
        localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + "88" + this.AllClientsSearch[x].company) !== null ||
        localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + "7" + this.AllClientsSearch[x].company) !== null) {
        this.AllClients.push(this.AllClientsSearch[x])
      }
    }

    setTimeout(() => {
      this.GeneralFunction()
    }, 1000);

  }
  //==========================================================================================================================================================>
  //ADDED BY DESIGN // UP
  //==========================================================================================================================================================>

  public showPopup = false;
  public shopRange = false;
  public shopFilter = false;
  public emptyResult = false;
  public delivery = false;

  windowScroll = false;

  @HostListener('window:scroll', ['$event']) onScrollEvent(): void {
    this.windowScroll = window.pageYOffset !== 0 ? true : false;
  }

  showHidePopup(value: boolean, type?: string): void {
    this.shopRange = false;
    this.shopFilter = false;
    this.showPopup = value;

    if (type === this.popupType.range) {
      this.shopRange = true;
    }


  }

  showEmptyResult(): void {
    this.emptyResult = true;
  }

  showDelivery(): void {
    this.delivery = true;
  }


  burgerMenu = false;
  burgerMenuNoScroll = false;
  headerRelative = false;

  showHideMenu(value: boolean): void {
    this.burgerMenu = value;

    if (value) {
      this.headerAbsolute = value;
      this.burgerMenuNoScroll = value;
    } else {
      setTimeout(() => {
        this.headerAbsolute = value;
        this.burgerMenuNoScroll = value;
      }, 1000);
    }
  }

  //==========================================================================================================================================================>
  //ADDED BY DESIGN // BUTTOM
  //==========================================================================================================================================================>
  filterSortActive = false;
  filterSortBlock = false;
  presentBlock = false;
  showDepartmentsPopup = false;
  showDepartmentsList = false;
  showProductPopup = false;
  showSortPopup = false;
  showSortList = false;
  headerAbsolute = false;

  showLogoutPopup = false;

  commentBlock = false;
  commentText = '0';

  popupType = {
    range: 'range',
    filter: 'filter'
  };



  commentCharacterLimit = 140;


  showHideSortBlock(value: boolean): void {
    this.filterSortActive = value;
    this.filterSortBlock = value;
  }

  showHideDepartmentsPopup(value: boolean): void {


    this.showDepartmentsPopup = value;
  }

  showHideSortPopup(value: boolean): void {

    // this.showSortPopup = value;
    if (value) {
      setTimeout(() => {

        document.querySelector('.order-popup.order-popup_sort.popup__content').classList.add('open')
      }, 10)
      this.showSortPopup = value;
    } else {
      setTimeout(() => {

        document.querySelector('.order-popup.order-popup_sort.popup__content').classList.remove('open')
      }, 10)
      setTimeout(() => {
        this.showSortPopup = value;
      }, 370)
    }


  }

  showHideSortList(): void {
    this.showSortList = !this.showSortList;
  }




  showHideLogoutPopup(value: boolean): void {
    this.showLogoutPopup = value;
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
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  public SendAllTeudotPop = false

  public ButtonsShowSentAllTeudot = true

  public SentArray = []

  public Finish = false


  public SendOpenTeudot() {

    this.SendAllTeudotPop = true
    this.Finish = false
  }

  public CancelSendOpenTeudot() {
    this.SendAllTeudotPop = false
    window.location.reload()


  }

  public WichToSend = 0
  public AllOrder
  public SendOpenTeudotConfirm(NumberTeuda) {

    this.WichToSend = NumberTeuda

    this.ButtonsShowSentAllTeudot = false
    this.AllOrder = null


    for (let x = 0; x < this.AllClientsSearch.length; x++) {

      if (this.WichToSend === 11) {

        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '88' + this.AllClientsSearch[x].company) !== null) {
          let data = this.SentArray.find(ob => ob.id === "id" + this.AllClientsSearch[x].ClientId + '88' + this.AllClientsSearch[x].company);

          if (data === undefined) {

            this.AllOrder = localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '88' + this.AllClientsSearch[x].company)
            this.AllOrder = JSON.parse(localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '88' + this.AllClientsSearch[x].company))

            this._ss.DocType = 88
            this._ss.DocTypeName = "הזמנה משריון"
            this._ss.OneClientInfo = this.AllClientsSearch[x]
            this.SentArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה משריון", id: "id" + this.AllClientsSearch[x].ClientId + '88' + this.AllClientsSearch[x].company })
            this.SendingTeuda()
            break;

          }

        }

        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '11' + this.AllClientsSearch[x].company) !== null) {
          let data = this.SentArray.find(ob => ob.id === "id" + this.AllClientsSearch[x].ClientId + '11' + this.AllClientsSearch[x].company);

          if (data === undefined) {

            this.AllOrder = localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '11' + this.AllClientsSearch[x].company)
            this.AllOrder = JSON.parse(localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '11' + this.AllClientsSearch[x].company))

            this._ss.DocType = 11
            this._ss.DocTypeName = "הזמנה"
            this._ss.OneClientInfo = this.AllClientsSearch[x]
            this.SentArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה", id: "id" + this.AllClientsSearch[x].ClientId + '11' + this.AllClientsSearch[x].company })
            this.SendingTeuda()
            break;

          }

        }
        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '170' + this.AllClientsSearch[x].company) !== null) {
          let data = this.SentArray.find(ob => ob.id === "id" + this.AllClientsSearch[x].ClientId + '170' + this.AllClientsSearch[x].company);

          if (data === undefined) {
            this.AllOrder = localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '170' + this.AllClientsSearch[x].company)
            this.AllOrder = JSON.parse(localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '170' + this.AllClientsSearch[x].company))

            this._ss.DocType = 170
            this._ss.DocTypeName = "הזמנה נוספת "
            this._ss.OneClientInfo = this.AllClientsSearch[x]
            this.SentArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה נוספת", id: "id" + this.AllClientsSearch[x].ClientId + '170' + this.AllClientsSearch[x].company })
            this.SendingTeuda()
            break;
          }

        }
        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '171' + this.AllClientsSearch[x].company) !== null) {
          let data = this.SentArray.find(ob => ob.id === "id" + this.AllClientsSearch[x].ClientId + '171' + this.AllClientsSearch[x].company);

          if (data === undefined) {
            this.AllOrder = localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '171' + this.AllClientsSearch[x].company)
            this.AllOrder = JSON.parse(localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '171' + this.AllClientsSearch[x].company))

            this._ss.DocType = 171
            this._ss.DocTypeName = "הזמנה נוספת 1"
            this._ss.OneClientInfo = this.AllClientsSearch[x]
            this.SentArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "1הזמנה נוספת", id: "id" + this.AllClientsSearch[x].ClientId + '171' + this.AllClientsSearch[x].company })
            this.SendingTeuda()
            break;
          }

        }
        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '172' + this.AllClientsSearch[x].company) !== null) {
          let data = this.SentArray.find(ob => ob.id === "id" + this.AllClientsSearch[x].ClientId + '172' + this.AllClientsSearch[x].company);

          if (data === undefined) {
            this.AllOrder = localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '172' + this.AllClientsSearch[x].company)
            this.AllOrder = JSON.parse(localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '172' + this.AllClientsSearch[x].company))

            this._ss.DocType = 172
            this._ss.DocTypeName = "הזמנה נוספת 2"
            this._ss.OneClientInfo = this.AllClientsSearch[x]
            this.SentArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "2הזמנה נוספת", id: "id" + this.AllClientsSearch[x].ClientId + '172' + this.AllClientsSearch[x].company })
            this.SendingTeuda()
            break;
          }

        }

      }

      if (this.WichToSend === 74) {
        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '74' + this.AllClientsSearch[x].company) !== null) {
          let data = this.SentArray.find(ob => ob.id === "id" + this.AllClientsSearch[x].ClientId + '74' + this.AllClientsSearch[x].company);

          if (data === undefined) {
            this.AllOrder = localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '74' + this.AllClientsSearch[x].company)
            this.AllOrder = JSON.parse(localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '74' + this.AllClientsSearch[x].company))

            this._ss.DocType = 74
            this._ss.DocTypeName = "ת. החזרה"
            this._ss.OneClientInfo = this.AllClientsSearch[x]
            this.SentArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "ת. החזרה", id: "id" + this.AllClientsSearch[x].ClientId + '74' + this.AllClientsSearch[x].company })
            this.SendingTeuda()
            break;
          }

        }
      }

      if (this.WichToSend === 7) {
        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '7' + this.AllClientsSearch[x].company) !== null) {
          let data = this.SentArray.find(ob => ob.id === "id" + this.AllClientsSearch[x].ClientId + '7' + this.AllClientsSearch[x].company);

          if (data === undefined) {
            this.AllOrder = localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '7' + this.AllClientsSearch[x].company)
            this.AllOrder = JSON.parse(localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '7' + this.AllClientsSearch[x].company))

            this._ss.DocType = 7
            this._ss.DocTypeName = "הצעת מחיר"
            this._ss.OneClientInfo = this.AllClientsSearch[x]
            this.SentArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הצעת מחיר", id: "id" + this.AllClientsSearch[x].ClientId + '7' + this.AllClientsSearch[x].company })
            this.SendingTeuda()
            break;
          }

        }
      }

      if (this.WichToSend === 0) {

        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '88' + this.AllClientsSearch[x].company) !== null) {
          let data = this.SentArray.find(ob => ob.id === "id" + this.AllClientsSearch[x].ClientId + '88' + this.AllClientsSearch[x].company);

          if (data === undefined) {

            this.AllOrder = localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '88' + this.AllClientsSearch[x].company)
            this.AllOrder = JSON.parse(localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '88' + this.AllClientsSearch[x].company))

            this._ss.DocType = 88
            this._ss.DocTypeName = "הזמנה משריון"
            this._ss.OneClientInfo = this.AllClientsSearch[x]
            this.SentArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה משריון", id: "id" + this.AllClientsSearch[x].ClientId + '88' + this.AllClientsSearch[x].company })
            this.SendingTeuda()
            break;

          }

        }

        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '11' + this.AllClientsSearch[x].company) !== null) {
          let data = this.SentArray.find(ob => ob.id === "id" + this.AllClientsSearch[x].ClientId + '11' + this.AllClientsSearch[x].company);

          if (data === undefined) {
            this.AllOrder = localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '11' + this.AllClientsSearch[x].company)
            this.AllOrder = JSON.parse(localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '11' + this.AllClientsSearch[x].company))

            this._ss.DocType = 11
            this._ss.DocTypeName = "הזמנה"
            this._ss.OneClientInfo = this.AllClientsSearch[x]
            this.SentArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה", id: "id" + this.AllClientsSearch[x].ClientId + '11' + this.AllClientsSearch[x].company })
            this.SendingTeuda()
            break;
          }

        }
        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '170' + this.AllClientsSearch[x].company) !== null) {
          let data = this.SentArray.find(ob => ob.id === "id" + this.AllClientsSearch[x].ClientId + '170' + this.AllClientsSearch[x].company);

          if (data === undefined) {
            this.AllOrder = localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '170' + this.AllClientsSearch[x].company)
            this.AllOrder = JSON.parse(localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '170' + this.AllClientsSearch[x].company))

            this._ss.DocType = 170
            this._ss.DocTypeName = "הזמנה נוספת "
            this._ss.OneClientInfo = this.AllClientsSearch[x]
            this.SentArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה נוספת", id: "id" + this.AllClientsSearch[x].ClientId + '170' + this.AllClientsSearch[x].company })
            this.SendingTeuda()
            break;
          }

        }
        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '171' + this.AllClientsSearch[x].company) !== null) {
          let data = this.SentArray.find(ob => ob.id === "id" + this.AllClientsSearch[x].ClientId + '171' + this.AllClientsSearch[x].company);

          if (data === undefined) {
            this.AllOrder = localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '171' + this.AllClientsSearch[x].company)
            this.AllOrder = JSON.parse(localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '171' + this.AllClientsSearch[x].company))

            this._ss.DocType = 171
            this._ss.DocTypeName = "הזמנה נוספת 1"
            this._ss.OneClientInfo = this.AllClientsSearch[x]
            this.SentArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה נוספת 1", id: "id" + this.AllClientsSearch[x].ClientId + '171' + this.AllClientsSearch[x].company })
            this.SendingTeuda()
            break;
          }

        }
        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '172' + this.AllClientsSearch[x].company) !== null) {
          let data = this.SentArray.find(ob => ob.id === "id" + this.AllClientsSearch[x].ClientId + '172' + this.AllClientsSearch[x].company);

          if (data === undefined) {
            this.AllOrder = localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '172' + this.AllClientsSearch[x].company)
            this.AllOrder = JSON.parse(localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '172' + this.AllClientsSearch[x].company))

            this._ss.DocType = 172
            this._ss.DocTypeName = "הזמנה נוספת 2"
            this._ss.OneClientInfo = this.AllClientsSearch[x]
            this.SentArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה נוספת 2 ", id: "id" + this.AllClientsSearch[x].ClientId + '172' + this.AllClientsSearch[x].company })
            this.SendingTeuda()
            break;
          }

        }
        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '74' + this.AllClientsSearch[x].company) !== null) {
          let data = this.SentArray.find(ob => ob.id === "id" + this.AllClientsSearch[x].ClientId + '74' + this.AllClientsSearch[x].company);

          if (data === undefined) {
            this.AllOrder = localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '74' + this.AllClientsSearch[x].company)
            this.AllOrder = JSON.parse(localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '74' + this.AllClientsSearch[x].company))

            this._ss.DocType = 74
            this._ss.DocTypeName = "ת. החזרה"
            this._ss.OneClientInfo = this.AllClientsSearch[x]
            this.SentArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "ת. החזרה", id: "id" + this.AllClientsSearch[x].ClientId + '74' + this.AllClientsSearch[x].company })
            this.SendingTeuda()
            break;
          }

        }
        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '7' + this.AllClientsSearch[x].company) !== null) {
          let data = this.SentArray.find(ob => ob.id === "id" + this.AllClientsSearch[x].ClientId + '7' + this.AllClientsSearch[x].company);

          if (data === undefined) {
            this.AllOrder = localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '7' + this.AllClientsSearch[x].company)
            this.AllOrder = JSON.parse(localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '7' + this.AllClientsSearch[x].company))

            this._ss.DocType = 7
            this._ss.DocTypeName = "הצעת מחיר"
            this._ss.OneClientInfo = this.AllClientsSearch[x]
            this.SentArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הצעת מחיר", id: "id" + this.AllClientsSearch[x].ClientId + '7' + this.AllClientsSearch[x].company })
            this.SendingTeuda()
            break;
          }

        }

      }

    }

    if (this.AllOrder === null) {
      this.Finish = true
    }

  }

  public AllOrderSwitch
  public TotalSumOAllOrder = 0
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

  public Vorder = false

  public HearaNewOrder = ""

  public OrderStatusNumberSend = "0"
  public OrderStatusNumber = "0"

  public SupplyDateTeuda = null

  public AllClientsHelp

  public DailyOrder = []
  public DailyOrderAllorder

  public OrderGood = false
  public DrivingTruckPop = true
  public BackArrowPop = true
  public OrderInProgressLine

  timeLeft: number = 60;
  interval;



  public ResForConfirmedOrder

  public SendingTeuda() {


    if (this.AllOrder.find(order => order.TeudaPackQuantity == 0 && order.TeudaQuantity == 0 && order.TeudaBonusQuantity == 0)) {

      alert('תעודה בוטלה, אנא וודא שבכל התעודות יש כמות')
      this.ButtonsShowSentAllTeudotOne = false
      this.CancelSendOpenTeudotOne()



    } else {

      this.TotalSumOAllOrder = 0
      for (let x = 0; x < this.AllOrder.length; x++) {
        this.TotalSumOAllOrder += this.AllOrder[x].YehidotPrice
        this.TotalSumOAllOrder += this.AllOrder[x].ArizotPrice
        this.AllOrder[x].TeudaTotalRow = this.AllOrder[x].ArizotPrice + this.AllOrder[x].YehidotPrice
      }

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
        this.Teuda()
        //מה קורה בתוך ההתניה
      } else {
        if (this._ss.OneClientInfo.COD + this._ss.OneClientInfo.COC + this.TotalSumOAllOrder < this._ss.OneClientInfo.CMC || this._ss.OneClientInfo.BCO === 0) {
          this.Teuda()
        } else {

          if (this._ss.OneClientInfo.BCO === 1) {
            alert("התראה: חריגת אובליגו ")
            this.Teuda()
          }

          if (this._ss.OneClientInfo.BCO === 2) {
            this.SentArray[this.SentArray.indexOf(this.SentArray.find(ob => ob.id === "id" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company))].Status = "חסימת אובליגו"
            setTimeout(() => {
              document.getElementById("id" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company).style.color = "red"
              this.SendOpenTeudotConfirm(this.WichToSend)
            }, 200);


          }

        }
      }

      if (localStorage.getItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this.HearaNewOrder = localStorage.getItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      } else {
        this.HearaNewOrder = ""
      }

    }
  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  public Teuda() {

    setTimeout(() => {

      this.orderProcess = true
      this.orderSuccess = true
      this._ss.OrderInProcess = true

      // localStorage.setItem("LastOrder"+this._ss.OneClientInfo.ClientId+this._ss.DocType+this._ss.OneClientInfo.company,JSON.stringify(this.AllOrder))

      this.OrderInProgressLine = "מכין נתונים"

      this.interval = setInterval(() => {
        if (this.timeLeft > 0) {
          this.timeLeft--;
        } else {
          this.timeLeft = 60;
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

      }, 60000);

      if (localStorage.getItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this.HearaNewOrder = localStorage.getItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      } else {
        this.HearaNewOrder = ""
      }
      if (localStorage.getItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this._ss.HearaNewOrder1 = localStorage.getItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      } else {
        this._ss.HearaNewOrder1 = ""
      }
      if (localStorage.getItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this._ss.HearaNewOrder2 = localStorage.getItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      } else {
        this._ss.HearaNewOrder2 = ""
      }
      if (localStorage.getItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this._ss.HearaNewOrder3 = localStorage.getItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      } else {
        this._ss.HearaNewOrder3 = ""
      }
      if (localStorage.getItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this._ss.HearaNewOrder4 = localStorage.getItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      } else {
        this._ss.HearaNewOrder4 = ""
      }

      if (localStorage.getItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this.SupplyDateTeuda = localStorage.getItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      }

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
        this.AllOrder[x].TeudaItemProfit = 0
        this.AllOrder[x].TeudaItemDiscount = 0
        this.AllOrder[x].TeudaItemRemark = this.AllOrder[x].TeudaItemRemark
        this.AllOrder[x].TeudaTotalRow = this.AllOrder[x].YehidotPrice + this.AllOrder[x].ArizotPrice
        this.AllOrder[x].TeudaTotalSumBrouto = 0
        this.AllOrder[x].TeudaTotalSumBeforeVat = 0
        this.AllOrder[x].TeudaTotalSumVat = this.TotalSumOAllOrderPlusVat - this.TotalSumOAllOrder
        this.AllOrder[x].TeudaTotalSum = 0
        this.AllOrder[x].TeudaProfit = 0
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
        this.AllOrder[x].TeudaRemark = this.AllOrder[x].TeudaRemark || (this.HearaNewOrder || "").replace(/[%,"\/\\<>=]/g, "")
        this.AllOrder[x].TeudaRemark1 = this.AllOrder[x].TeudaRemark1 || (this._ss.HearaNewOrder1 || "").replace(/[%,"\/\\<>=]/g, "")
        this.AllOrder[x].TeudaRemark2 = this.AllOrder[x].TeudaRemark2 || (this._ss.HearaNewOrder2 || "").replace(/[%,"\/\\<>=]/g, "")
        this.AllOrder[x].TeudaRemark3 = this.AllOrder[x].TeudaRemark3 || (this._ss.HearaNewOrder3 || "").replace(/[%,"\/\\<>=]/g, "")
        this.AllOrder[x].TeudaRemark4 = this.AllOrder[x].TeudaRemark4 || (this._ss.HearaNewOrder4 || "").replace(/[%,"\/\\<>=]/g, "")
        this.AllOrder[x].TeudaRemark5 = this.AllOrder[x].TeudaRemark5 || ""
        this.AllOrder[x].TeudaDeliveryAddr = this._ss.OneClientInfo.Address
        this.AllOrder[x].TeudaDeliveryCity = this._ss.OneClientInfo.CustCity
        this.AllOrder[x].TeudaRef = ""
        this.AllOrder[x].TeudaCompany = ""
        this.AllOrder[x].TeudaUnitPerPack = this.AllOrder[x].ItemPack
        // this.AllOrder[x].IfChangePriceOrDisc = 0
        this.AllOrder[x].TotalLines = this.AllOrder.length
        this.AllOrder[x].PicName = ""
        this.AllOrder[x].Stock = this.AllOrder[x].Stock
        this.AllOrder[x].Longitude = ""
        this.AllOrder[x].Latitude = ""
        this.AllOrder[x].TeudaUnitPerPack = this.AllOrder[x].ItemPack
        this.AllOrder[x].ItemBarcode = this.AllOrder[x].ItemBarcode
        this.AllOrder[x].TeudaTypeName = this._ss.DocTypeName
        this.AllOrder[x].TeudaCompany = this._ss.OneClientInfo.company
        this.AllOrder[x].Tve = this._ss.VersionNumber
        this.AllOrder[x].Sent = "Auto"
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
          this.AllOrder[x].TeudaItemDiscount = y
          // this.AllOrder[x].IfChangePriceOrDisc = 1
          if (this.OrderStatusNumber === "2") {
            this.OrderStatusNumberSend = "2"
          }

        }

      }

      //remove alt letters
      for (let x = 0; x < this.AllOrder.length; x++) {
        for (let y = 0; y < this.AllOrder[x].TeudaItemRemark.length; y++) {
          if (this.AllOrder[x].TeudaItemRemark.toString().slice(y, y + 1) === "," || this.AllOrder[x].TeudaItemRemark.toString().slice(y, y + 1) === "&") {
            this.AllOrder[x].TeudaItemRemark = this.AllOrder[x].TeudaItemRemark.slice(0, y) + this.AllOrder[x].TeudaItemRemark.slice(y + 1, this.AllOrder[x].TeudaItemRemark.length);

          }

        }

      }

      for (let x = 0; x < this.AllOrder.length; x++) {
        for (let y = 0; y < this.AllOrder[x].Client_Name.length; y++) {
          if (this.AllOrder[x].Client_Name.toString().slice(y, y + 1) === "," || this.AllOrder[x].Client_Name.toString().slice(y, y + 1) === "&") {
            this.AllOrder[x].Client_Name = this.AllOrder[x].Client_Name.slice(0, y) + this.AllOrder[x].Client_Name.slice(y + 1, this.AllOrder[x].Client_Name.length);

          }

        }

      }

      for (let x = 0; x < this.AllOrder.length; x++) {
        for (let y = 0; y < this.AllOrder[x].Product_Name.length; y++) {
          if (this.AllOrder[x].Product_Name.toString().slice(y, y + 1) === "," || this.AllOrder[x].Product_Name.toString().slice(y, y + 1) === "&") {
            this.AllOrder[x].Product_Name = this.AllOrder[x].Product_Name.slice(0, y) + this.AllOrder[x].Product_Name.slice(y + 1, this.AllOrder[x].Product_Name.length);

          }

        }

      }

      for (let x = 0; x < this.AllOrder.length; x++) {
        for (let y = 0; y < this.AllOrder[x].TeudaDeliveryAddr.length; y++) {
          if (this.AllOrder[x].TeudaDeliveryAddr.toString().slice(y, y + 1) === "," || this.AllOrder[x].TeudaDeliveryAddr.toString().slice(y, y + 1) === "&") {
            this.AllOrder[x].TeudaDeliveryAddr = this.AllOrder[x].TeudaDeliveryAddr.slice(0, y) + this.AllOrder[x].TeudaDeliveryAddr.slice(y + 1, this.AllOrder[x].TeudaDeliveryAddr.length);

          }

        }

      }

      for (let x = 0; x < this.AllOrder.length; x++) {
        for (let y = 0; y < this.AllOrder[x].TeudaDeliveryCity.length; y++) {
          if (this.AllOrder[x].TeudaDeliveryCity.toString().slice(y, y + 1) === "," || this.AllOrder[x].TeudaDeliveryCity.toString().slice(y, y + 1) === "&") {
            this.AllOrder[x].TeudaDeliveryCity = this.AllOrder[x].CustCity.slice(0, y) + this.AllOrder[x].TeudaDeliveryCity.slice(y + 1, this.AllOrder[x].TeudaDeliveryCity.length);

          }

        }

      }

      //--------------------------------------------------->

      const isTeudaNumAlreadyExisting = this.AllOrder.filter(ord => ord.TeudaNum)

      //TODO refactor this after V613.2

      // let intDate = +new Date();

      this.NewCart = new Date().getTime()

      this.NewCart = this.NewCart + "000" + this._ss.AgentIdConnected

      this.OrderInProgressLine = "מספר תעודה" + this.NewCart + "אנא המתן"

      console.log(isTeudaNumAlreadyExisting)

      if (isTeudaNumAlreadyExisting.length) {

        const { TeudaNum } = isTeudaNumAlreadyExisting[0]

        this.AllOrder = this.AllOrder.map(ord => ({ ...ord, TeudaNum }))

        this.NewCart = TeudaNum

      } else {

        for (let x = 0; x < this.AllOrder.length; x++) {
          this.AllOrder[x].TeudaNum = this.NewCart
        }

      }

      this._ss.AllOrderString({
        DATAString: JSON.stringify(
          this.AllOrder),
        TeudaType: this._ss.DocType,
        TeudaNum: this.NewCart,
        AgentID: this._ss.AgentIdConnected,
        Client_Name: this._ss.OneClientInfo.Client_Name,
        TeudaTotalSum: this.TotalSumOAllOrder,
        TotalLines: this.AllOrder.length,
        TeudaRemark: (this.HearaNewOrder || "").replace(/[%,"\/\\<>=]/g, ""),
        Company: this._ss.OneClientInfo.company,
        Status: this.OrderStatusNumberSend
      }).subscribe(
        res => {

          this.OrderInProgressLine = "שולח תעודה"

          setTimeout(() => {

            this._ss.CheckConfirmedOrder(this.NewCart).subscribe(
              res => {

                this.ResForConfirmedOrder = res
                this.ResForConfirmedOrder = this.ResForConfirmedOrder.recordset

                setTimeout(() => {
                  if (this.ResForConfirmedOrder.length === 0 || this.ResForConfirmedOrder === null || this.ResForConfirmedOrder === undefined) {

                    this.SentArray[this.SentArray.indexOf(this.SentArray.find(ob => ob.id === "id" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company))].Status = "נכשל"

                    setTimeout(() => {
                      document.getElementById("id" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company).style.color = "red"
                    }, 200);

                    this.orderError = true
                    this.OrderGood = false
                    this.DrivingTruckPop = false
                    this.BackArrowPop = true
                    this._ss.OrderInProcess = false
                    setTimeout(() => {
                      this.SendOpenTeudotConfirm(this.WichToSend)
                    }, 2000);

                  } else {

                    this.SentArray[this.SentArray.indexOf(this.SentArray.find(ob => ob.id === "id" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company))].Status = "נשלח"
                    setTimeout(() => {
                      document.getElementById("id" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company).style.color = "green"
                    }, 200);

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

                    this._ss.HearaNewOrder1 = ""
                    this._ss.HearaNewOrder2 = ""
                    this._ss.HearaNewOrder3 = ""
                    this._ss.HearaNewOrder4 = ""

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

                    setTimeout(() => {
                      this.SendOpenTeudotConfirm(this.WichToSend)
                    }, 2000);

                  }
                }, 500);


              }
            )


          }, 1500);


        }
      )

    }, 200);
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
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  public ButtonsShowSentAllTeudotOne = false
  public SendOpenTeudotOnePop = false
  public SendOpenTeudotOne() {
    this.SendOpenTeudotOnePop = true

  }

  public CancelSendOpenTeudotOne() {
    this.SendOpenTeudotOnePop = false
    window.location.reload()

  }

  public SendOpenTeudotOneConfirm(ClientId, TypeNum, company, Type) {

    if (TypeNum !== null) {

      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].ClientId === ClientId && this.AllClientsSearch[x].company === company) {
          this._ss.OneClientInfo = this.AllClientsSearch[x]
        }
      }

      this._ss.DocType = TypeNum
      this._ss.DocTypeName = Type

      this.AllOrder = localStorage.getItem('AllOrder' + ClientId + TypeNum + company)
      this.AllOrder = JSON.parse(this.AllOrder)

      if (this.AllOrder.find(order => order.TeudaPackQuantity == 0 && order.TeudaQuantity == 0 && order.TeudaBonusQuantity == 0)) {
        alert('תעודה בוטלה, אנא וודא שבכל התעודות יש כמות')
        this.ButtonsShowSentAllTeudotOne = false
        this.CancelSendOpenTeudotOne()
      } else {

        this.ButtonsShowSentAllTeudotOne = true

        this.TotalSumOAllOrder = 0
        for (let x = 0; x < this.AllOrder.length; x++) {
          this.TotalSumOAllOrder += this.AllOrder[x].YehidotPrice
          this.TotalSumOAllOrder += this.AllOrder[x].ArizotPrice
          this.AllOrder[x].TeudaTotalRow = this.AllOrder[x].ArizotPrice + this.AllOrder[x].YehidotPrice
        }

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
          this.TeudaOne()
          //מה קורה בתוך ההתניה
        } else {
          if (this._ss.OneClientInfo.COD + this._ss.OneClientInfo.COC + this.TotalSumOAllOrder < this._ss.OneClientInfo.CMC || this._ss.OneClientInfo.BCO === 0) {
            this.TeudaOne()
          } else {

            if (this._ss.OneClientInfo.BCO === 1) {
              alert("התראה: חריגת אובליגו ")
              this.TeudaOne()
            }

            if (this._ss.OneClientInfo.BCO === 2) {
              this._ss.DocTypeName = "הזמנה"
              this._ss.DocType = 11
              alert(" חסימה עקב חריגת אובליגו ")
              this._ss.AllClientsHold = this.AllClients
              this.LoadingClient = true
              setTimeout(() => {
                this.router.navigate(['products'])
              }, 100);

            }

          }
        }
      }
    } else {
      alert('ישנה שגיאה בשליחת התעודה')
    }

  }

  //==========================================================================================================================================================>

  public SendOpenTeudotOnePopConfirm = false

  public CancelSendOpenTeudotOnePopConfirm() {

    this.SendOpenTeudotOnePopConfirm = false
  }
  //==========================================================================================================================================================>
  public TeudaOne() {

    setTimeout(() => {

      this.orderProcess = true
      this.orderSuccess = true

      this._ss.OrderInProcess = true

      // localStorage.setItem("LastOrder"+this._ss.OneClientInfo.ClientId+this._ss.DocType+this._ss.OneClientInfo.company,JSON.stringify(this.AllOrder))

      this.OrderInProgressLine = "מכין נתונים"

      this.interval = setInterval(() => {
        if (this.timeLeft > 0) {
          this.timeLeft--;
        } else {
          this.timeLeft = 60;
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

      }, 60000);

      if (localStorage.getItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this.HearaNewOrder = localStorage.getItem("HearaNewOrder" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      } else {
        this.HearaNewOrder = ""
      }

      if (localStorage.getItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this._ss.HearaNewOrder1 = localStorage.getItem("HearaNewOrder1" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      } else {
        this._ss.HearaNewOrder1 = ""
      }
      if (localStorage.getItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this._ss.HearaNewOrder2 = localStorage.getItem("HearaNewOrder2" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      } else {
        this._ss.HearaNewOrder2 = ""
      }
      if (localStorage.getItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this._ss.HearaNewOrder3 = localStorage.getItem("HearaNewOrder3" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      } else {
        this._ss.HearaNewOrder3 = ""
      }
      if (localStorage.getItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this._ss.HearaNewOrder4 = localStorage.getItem("HearaNewOrder4" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      } else {
        this._ss.HearaNewOrder4 = ""
      }

      if (localStorage.getItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company) !== null) {
        this.SupplyDateTeuda = localStorage.getItem("SupplyDateTeuda" + this._ss.OneClientInfo.ClientId + this._ss.DocType + this._ss.OneClientInfo.company)
      }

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
        this.AllOrder[x].TeudaItemProfit = 0
        this.AllOrder[x].TeudaItemDiscount = 0
        this.AllOrder[x].TeudaItemRemark = this.AllOrder[x].TeudaItemRemark
        this.AllOrder[x].TeudaTotalRow = this.AllOrder[x].YehidotPrice + this.AllOrder[x].ArizotPrice
        this.AllOrder[x].TeudaTotalSumBrouto = 0
        this.AllOrder[x].TeudaTotalSumBeforeVat = 0
        this.AllOrder[x].TeudaTotalSumVat = this.TotalSumOAllOrderPlusVat - this.TotalSumOAllOrder
        this.AllOrder[x].TeudaTotalSum = 0
        this.AllOrder[x].TeudaProfit = 0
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
        this.AllOrder[x].TeudaRemark = this.AllOrder[x].TeudaRemark || (this.HearaNewOrder || "").replace(/[%,"\/\\<>=]/g, "")
        this.AllOrder[x].TeudaRemark1 = this.AllOrder[x].TeudaRemark1 || (this._ss.HearaNewOrder1 || "").replace(/[%,"\/\\<>=]/g, "")
        this.AllOrder[x].TeudaRemark2 = this.AllOrder[x].TeudaRemark2 || (this._ss.HearaNewOrder2 || "").replace(/[%,"\/\\<>=]/g, "")
        this.AllOrder[x].TeudaRemark3 = this.AllOrder[x].TeudaRemark3 || (this._ss.HearaNewOrder3 || "").replace(/[%,"\/\\<>=]/g, "")
        this.AllOrder[x].TeudaRemark4 = this.AllOrder[x].TeudaRemark4 || (this._ss.HearaNewOrder4 || "").replace(/[%,"\/\\<>=]/g, "")
        this.AllOrder[x].TeudaRemark5 = this.AllOrder[x].TeudaRemark5 || ""
        this.AllOrder[x].TeudaDeliveryAddr = this._ss.OneClientInfo.Address
        this.AllOrder[x].TeudaDeliveryCity = this._ss.OneClientInfo.CustCity
        this.AllOrder[x].TeudaRef = ""
        this.AllOrder[x].TeudaCompany = ""
        this.AllOrder[x].TeudaUnitPerPack = this.AllOrder[x].ItemPack
        // this.AllOrder[x].IfChangePriceOrDisc = 0
        this.AllOrder[x].TotalLines = this.AllOrder.length
        this.AllOrder[x].PicName = ""
        this.AllOrder[x].Stock = this.AllOrder[x].Stock
        this.AllOrder[x].Longitude = ""
        this.AllOrder[x].Latitude = ""
        this.AllOrder[x].TeudaUnitPerPack = this.AllOrder[x].ItemPack
        this.AllOrder[x].ItemBarcode = this.AllOrder[x].ItemBarcode
        this.AllOrder[x].TeudaTypeName = this._ss.DocTypeName
        this.AllOrder[x].TeudaCompany = this._ss.OneClientInfo.company
        this.AllOrder[x].Tve = this._ss.VersionNumber
        this.AllOrder[x].Sent = "Auto-Single"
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
          this.AllOrder[x].TeudaItemDiscount = y
          // this.AllOrder[x].IfChangePriceOrDisc = 1
          if (this.OrderStatusNumber === "2") {
            this.OrderStatusNumberSend = "2"
          }

        }

      }

      //remove alt letters
      for (let x = 0; x < this.AllOrder.length; x++) {
        for (let y = 0; y < this.AllOrder[x].TeudaItemRemark.length; y++) {
          if (this.AllOrder[x].TeudaItemRemark.toString().slice(y, y + 1) === "," || this.AllOrder[x].TeudaItemRemark.toString().slice(y, y + 1) === "&") {
            this.AllOrder[x].TeudaItemRemark = this.AllOrder[x].TeudaItemRemark.slice(0, y) + this.AllOrder[x].TeudaItemRemark.slice(y + 1, this.AllOrder[x].TeudaItemRemark.length);

          }

        }

      }

      for (let x = 0; x < this.AllOrder.length; x++) {
        for (let y = 0; y < this.AllOrder[x].Client_Name.length; y++) {
          if (this.AllOrder[x].Client_Name.toString().slice(y, y + 1) === "," || this.AllOrder[x].Client_Name.toString().slice(y, y + 1) === "&") {
            this.AllOrder[x].Client_Name = this.AllOrder[x].Client_Name.slice(0, y) + this.AllOrder[x].Client_Name.slice(y + 1, this.AllOrder[x].Client_Name.length);

          }

        }

      }

      for (let x = 0; x < this.AllOrder.length; x++) {
        for (let y = 0; y < this.AllOrder[x].Product_Name.length; y++) {
          if (this.AllOrder[x].Product_Name.toString().slice(y, y + 1) === "," || this.AllOrder[x].Product_Name.toString().slice(y, y + 1) === "&") {
            this.AllOrder[x].Product_Name = this.AllOrder[x].Product_Name.slice(0, y) + this.AllOrder[x].Product_Name.slice(y + 1, this.AllOrder[x].Product_Name.length);

          }

        }

      }

      for (let x = 0; x < this.AllOrder.length; x++) {
        for (let y = 0; y < this.AllOrder[x].TeudaDeliveryAddr.length; y++) {
          if (this.AllOrder[x].TeudaDeliveryAddr.toString().slice(y, y + 1) === "," || this.AllOrder[x].TeudaDeliveryAddr.toString().slice(y, y + 1) === "&") {
            this.AllOrder[x].TeudaDeliveryAddr = this.AllOrder[x].TeudaDeliveryAddr.slice(0, y) + this.AllOrder[x].TeudaDeliveryAddr.slice(y + 1, this.AllOrder[x].TeudaDeliveryAddr.length);

          }

        }

      }

      for (let x = 0; x < this.AllOrder.length; x++) {
        for (let y = 0; y < this.AllOrder[x].TeudaDeliveryCity.length; y++) {
          if (this.AllOrder[x].TeudaDeliveryCity.toString().slice(y, y + 1) === "," || this.AllOrder[x].TeudaDeliveryCity.toString().slice(y, y + 1) === "&") {
            this.AllOrder[x].TeudaDeliveryCity = this.AllOrder[x].CustCity.slice(0, y) + this.AllOrder[x].TeudaDeliveryCity.slice(y + 1, this.AllOrder[x].TeudaDeliveryCity.length);

          }

        }

      }

      //--------------------------------------------------->


      const isTeudaNumAlreadyExisting = this.AllOrder.filter(ord => ord.TeudaNum)

      //TODO refactor this after V613.2

      // let intDate = +new Date();

      this.NewCart = new Date().getTime() + "000" + this._ss.AgentIdConnected

      // this.NewCart = this.NewCart + "000" + this._ss.AgentIdConnected

      this.OrderInProgressLine = "מספר תעודה" + this.NewCart + "אנא המתן"

      console.log(isTeudaNumAlreadyExisting)

      if (isTeudaNumAlreadyExisting.length) {

        const { TeudaNum } = isTeudaNumAlreadyExisting[0]

        this.AllOrder = this.AllOrder.map(ord => ({ ...ord, TeudaNum }))

        this.NewCart = TeudaNum

      } else {

        for (let x = 0; x < this.AllOrder.length; x++) {
          this.AllOrder[x].TeudaNum = this.NewCart
        }

      }
      this._ss.AllOrderString({
        DATAString: JSON.stringify(
          this.AllOrder),
        TeudaType: this._ss.DocType,
        TeudaNum: this.NewCart,
        AgentID: this._ss.AgentIdConnected,
        Client_Name: this._ss.OneClientInfo.Client_Name,
        TeudaTotalSum: this.TotalSumOAllOrder,
        TotalLines: this.AllOrder.length,
        TeudaRemark: (this.HearaNewOrder || "").replace(/[%,"\/\\<>=]/g, ""),
        Company: this._ss.OneClientInfo.company,
        Status: this.OrderStatusNumberSend
      }).subscribe(
        res => {

          this.OrderInProgressLine = "שולח תעודה"

          setTimeout(() => {

            this._ss.CheckConfirmedOrder(this.NewCart).subscribe(
              res => {

                this.ResForConfirmedOrder = res
                this.ResForConfirmedOrder = this.ResForConfirmedOrder.recordset

                setTimeout(() => {
                  if (this.ResForConfirmedOrder.length === 0 || this.ResForConfirmedOrder === null || this.ResForConfirmedOrder === undefined) {

                    this.orderError = true
                    this.OrderGood = false
                    this.DrivingTruckPop = false
                    this.BackArrowPop = true
                    this._ss.OrderInProcess = false
                    setTimeout(() => {
                      alert("ישנה תקלה אנא נסה שנית")
                    }, 2000);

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

                    this._ss.HearaNewOrder1 = ""
                    this._ss.HearaNewOrder2 = ""
                    this._ss.HearaNewOrder3 = ""
                    this._ss.HearaNewOrder4 = ""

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

                    setTimeout(() => {

                      this.AllOpenTeudaArray = []
                      for (let x = 0; x < this.AllClientsSearch.length; x++) {

                        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '11' + this.AllClientsSearch[x].company) !== null) {
                          this._ss.OneClientInfo = this.AllClientsSearch[x]
                          this.AllOpenTeudaArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה", TypeNum: 11, ClientId: this.AllClientsSearch[x].ClientId, company: this.AllClientsSearch[x].company })
                        }

                        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '170' + this.AllClientsSearch[x].company) !== null) {
                          this._ss.OneClientInfo = this.AllClientsSearch[x]
                          this.AllOpenTeudaArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה", TypeNum: 170, ClientId: this.AllClientsSearch[x].ClientId, company: this.AllClientsSearch[x].company })
                        }
                        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '171' + this.AllClientsSearch[x].company) !== null) {
                          this._ss.OneClientInfo = this.AllClientsSearch[x]
                          this.AllOpenTeudaArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה", TypeNum: 171, ClientId: this.AllClientsSearch[x].ClientId, company: this.AllClientsSearch[x].company })
                        }
                        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '172' + this.AllClientsSearch[x].company) !== null) {
                          this._ss.OneClientInfo = this.AllClientsSearch[x]
                          this.AllOpenTeudaArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה", TypeNum: 172, ClientId: this.AllClientsSearch[x].ClientId, company: this.AllClientsSearch[x].company })
                        }
                        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '7' + this.AllClientsSearch[x].company) !== null) {
                          this._ss.OneClientInfo = this.AllClientsSearch[x]
                          this.AllOpenTeudaArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הצעת מחיר", TypeNum: 7, ClientId: this.AllClientsSearch[x].ClientId, company: this.AllClientsSearch[x].company })
                        }
                        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '74' + this.AllClientsSearch[x].company) !== null) {
                          this._ss.OneClientInfo = this.AllClientsSearch[x]
                          this.AllOpenTeudaArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "ת. החזרה", TypeNum: 74, ClientId: this.AllClientsSearch[x].ClientId, company: this.AllClientsSearch[x].company })
                        }

                        if (localStorage.getItem('AllOrder' + this.AllClientsSearch[x].ClientId + '88' + this.AllClientsSearch[x].company) !== null) {
                          this._ss.OneClientInfo = this.AllClientsSearch[x]
                          this.AllOpenTeudaArray.push({ Client_Name: this.AllClientsSearch[x].Client_Name, Status: "בשליחה..", Type: "הזמנה משריון", TypeNum: 88, ClientId: this.AllClientsSearch[x].ClientId, company: this.AllClientsSearch[x].company })
                        }

                      }
                      this.ButtonsShowSentAllTeudotOne = false
                      this.SendOpenTeudotOnePopConfirm = true
                    }, 2000);

                  }
                }, 500);


              }
            )


          }, 1500);


        }
      )

    }, 200);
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

  // !!!!!!!!!!!!!! CLIENTS COMPONENT CLOSING TAG
}
  // !!!!!!!!!!!!!! CLIENTS COMPONENT CLOSING TAG


//=====================================================================================================================================================================================================================================================================>
//=====================================================================================================================================================================================================================================================================>

//=====================================================================================================================================================================================================================================================================>
//=====================================================================================================================================================================================================================================================================>




