import { Component, OnInit, AfterViewChecked } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { compress, decompress } from 'lz-string';
import { Location } from '@angular/common';

@Component({
  selector: 'app-dohotmotzarimreverse',
  templateUrl: './dohotmotzarimreverse.component.html',
  styleUrls: ['./dohotmotzarimreverse.component.css']
})
export class DohotmotzarimreverseComponent implements OnInit, AfterViewChecked {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, private location: Location) { }

  public form: FormGroup

  public ProductsNumOfTimes

  public AllProductsSearch

  public AllProducts

  public AllClientsSearch

  public AllClients

  public First = true

  public Second = false

  scrollY = 0

  windowWidth = window.innerWidth

  hasTDashKabalaQueries = false;

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

  ngOnInit(): void {
    window.scrollTo(0, 0);

    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
    if (this._ss.CustomerInformation === null) {
      if (localStorage.getItem("CustomerInformation") !== null) {
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
        this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
      }
    }
    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////


    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {
      this._ss.UserNameConnected = localStorage.getItem('UserName')
      this._ss.AgentIdConnected = localStorage.getItem('AgentId')
    }

    this.form = this._fb.group({
      ClientSearch: ["", Validators.required],
      ProductSearch: ["", Validators.required],
    }
    )


    this._ss.getFirstPageOfDohotMotzarimReverse().subscribe({
      next: (res: any) => {

        if (res.recordset) {
          this.AllProducts = res.recordset
          this.hasTDashKabalaQueries = true;
          return
        }

        this.oldMethodWithoutTDashDocSub()
      },error: ()=>{

        this.oldMethodWithoutTDashDocSub()
      }
    })





  }

  ngAfterViewChecked() {

    if (!this.Second && this.scrollY) scrollTo({ top: this.scrollY, behavior: 'auto' })

  }

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

  oldMethodWithoutTDashDocSub() {
    this.AllProductsSearch = decompress(localStorage.getItem('AllProducts'))
    this.AllProductsSearch = JSON.parse(this.AllProductsSearch)

    for (let x = 0; x < this.AllProductsSearch.length; x++) {

      this.AllProductsSearch[x].NumOfTimes = 0
      this.AllProductsSearch[x].DocPrice = 0
      this.AllProductsSearch[x].DocDiscount = 0
      this.AllProductsSearch[x].docquantity = 0
      // this.AllProductsSearch[x].ProductIdNoChange = this.AllProductsSearch[x].ProductId
      let str = this.AllProductsSearch[x].Product_Name
      let strid = this.AllProductsSearch[x].ProductId
      this.AllProductsSearch[x].Product_Name = str.toString().toLowerCase()
      this.AllProductsSearch[x].ProductId = strid.toString().toLowerCase()
      this.AllProductsSearch[x].present = { icon: true, showContent: false }

    }

    this.AllProducts = this.AllProductsSearch

    this.AllClientsSearch = decompress(localStorage.getItem('AllClients'))
    this.AllClientsSearch = JSON.parse(this.AllClientsSearch)

    this.AllClients = this.AllClientsSearch
  }

  public MoveToDohotMotzarim() {
    if (this.Second === true) {

      this.Second = false
      this.First = true

    } else {
      this.router.navigate(['dohotmotzarim'])
    }


  }

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

  public ChoosenProduct = ""
  loading = false
  hasUpdatedChart = false

  public GetProductNums(id, Product_Name) {

    // this.location.go('dohotmotzarimreverse')
    this.loading = true
    this.scrollY = window.scrollY
    // window.scrollTo(0, 0);
    this.ChoosenProduct = Product_Name
    this.AllClients = []
    this.Second = true
    this.First = false


    // console.log(this.scrollY);
    this._ss.getCustItemSales(id).subscribe({
      next: res => {

        // if (typeof res != 'string'){
        //   const obj = res.recordset.reduce((prev,curr)=>{
        //     prev[curr.DocCustCode] = curr
        //     return prev
        //   },{})
        //   const reducedArr = Object.values(obj)
        //   console.log({reducedArr,length:Object.keys(obj).length});
        //   this.AllClients = Object.values(obj)
        // }

        console.log({ res });

        if (typeof res !== 'string') {
          this.hasUpdatedChart = true
          this.AllClients = res.recordset
          this.loading = false

          return
        }

        this.getFromProductNumOldMethod(id)

      },
      error: err => {
        console.log(err);
        this.getFromProductNumOldMethod(id)
      }
    })



  }

  getFromProductNumOldMethod(id) {
    this.hasUpdatedChart = false
    this._ss.GetProductNumPerClients(id).subscribe({


      next: res => {
        console.log(res);

        this.AllClients = res
        this.AllClients = this.AllClients.recordset

        for (let x = 0; x < this.AllClients.length; x++) {
          for (let y = 0; y < this.AllClientsSearch.length; y++) {
            if (this.AllClients[x].ClientId === this.AllClientsSearch[y].ClientId) {
              this.AllClients[x].Client_Name = this.AllClientsSearch[y].Client_Name
            }
          }
        }
        this.loading = false

      },
      error: err => {
        console.log(err);
        this.loading = false
        alert('לא ניתן להביא נתונים')
      }
    }
    )
  }


  public ChoosenClient = ""

  public GetClientsPricess(ClientId, company, Client_Name) {
    window.scrollTo(0, 0);
    this.ChoosenClient = Client_Name
    this.Second = true
    this.First = false

    this._ss.GetAllPricesDohot(ClientId, company).subscribe(
      res => {

        this.ProductsNumOfTimes = res
        this.ProductsNumOfTimes = this.ProductsNumOfTimes.recordset


        for (let x = 0; x < this.AllProductsSearch.length; x++) {
          for (let y = 0; y < this.ProductsNumOfTimes.length; y++) {
            if (this.AllProductsSearch[x].ProductId === this.ProductsNumOfTimes[y].ProductId) {

              this.AllProductsSearch[x] = this.ProductsNumOfTimes[y]

            }

          }
        }


        this.AllProducts = this.AllProductsSearch

      })
  }


  public NumOfUp = true
  public SortNumOfTimes() {

    // Better to do comparison one time instead of every time inside sort
    if (this.NumOfUp) {
      this.AllClients.sort(function (a, b) {
        return b.NumOfTimes - a.NumOfTimes;
      });
    } else {
      this.AllClients.sort(function (a, b) {
        return a.NumOfTimes - b.NumOfTimes;
      });
    }

    this.NumOfUp = !this.NumOfUp

  }

  sortArr = [true, false, false, false]

  sortString(valueToSortBy: string, arrayToSort: string) {
    let bool
    let i

    switch (valueToSortBy) {
      case 'Client_Name':
        i = 0
        break;
      case 'ClientId':
        i = 1
        break;
      case 'ProductId':
        i = 2
        break;
      case 'Product_Name':
        i = 3
        break;

      default:
        console.log('I should never return');
        return
    }
    bool = this.sortArr[i]
    this.sortArr = this.sortArr.map(_ => false)

    this.sortArr[i] = bool


    if (bool) {
      this[arrayToSort].sort((a, b) => new Intl.Collator('he').compare(b[valueToSortBy], a[valueToSortBy]));
    } else {
      this[arrayToSort].sort((a, b) => new Intl.Collator('he').compare(a[valueToSortBy], b[valueToSortBy]));
    }

    this.sortArr[i] = !bool

  }

  sortArrNumber = [false, false]


  sortNumber(valueToSortBy: string, arrayToSort: string) {
    let bool
    let i

    switch (valueToSortBy) {
      case 'sumtotalrows':
        i = 0
        break;
      case 'sumqty':
        i = 1
        break;

      default:
        console.log('I should never return');
        return
    }
    bool = this.sortArrNumber[i]
    this.sortArrNumber = this.sortArrNumber.map(_ => false)

    this.sortArrNumber[i] = bool


    if (!bool) {
      this[arrayToSort].sort((a, b) => (+String(b[valueToSortBy]).replace(/-/g, '') - +String(a[valueToSortBy]).replace(/-/g, '')));
    } else {
      this[arrayToSort].sort((a, b) => (+String(a[valueToSortBy]).replace(/-/g, '') - +String(b[valueToSortBy]).replace(/-/g, '')));
    }

    this.sortArrNumber[i] = !bool
  }


  trackByFnClient(ac) {
    return ac.ClientId
  }

  trackByFnProduct(ap) {
    return ap.ProductId
  }




  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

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
  public ClearClientSearch() {
    window.scrollTo(0, 0);

    this.AllClients = []

    this.form.reset()
    for (let x = 0; x < this.AllClientsSearch.length; x++) {

      this.AllClients.push(this.AllClientsSearch[x])

    }

  }

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

  public SearchClient() {
    window.scrollTo(0, 0);
    this.AllClients = []

    window.scrollTo(0, 0);


    if (this.form.controls['ClientSearch'].value === "" || this.form.controls['ClientSearch'].value.length === 0) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClients.length < 100) {
          this.AllClients.push(this.AllClientsSearch[x])
        }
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
            this.AllClientsSearch[x].ClientId.toString().slice(z, this.form.controls['ClientSearch'].value.length + z) === this.form.controls['ClientSearch'].value.toString().slice(0, this.form.controls['ClientSearch'].value.length)
          ) {
            let data = this.AllClients.find(ob => ob.ClientId === this.AllClientsSearch[x].ClientId);
            if (data === undefined) {
              this.AllClients.push(this.AllClientsSearch[x])
            }

          }
        }
      }
    }


  }
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  public ClearProductsSearch() {
    window.scrollTo(0, 0);
    this.AllProducts = []

    this.form.reset()

    for (let x = 0; x < this.AllProductsSearch.length; x++) {
      this.AllProducts.push(this.AllProductsSearch[x])
      if (this.AllProducts.length === 200) {
        break;
      }
    }

  }
  //==========================================================================================================================================================>
  public SearchProducts() {


    if (this.form.controls['ProductSearch'].value === null) {

    } else {

      window.scrollTo(0, 0);

      this.AllProducts = []


      if (this.form.controls['ProductSearch'].value === "" || this.form.controls['ProductSearch'].value.length === 0) {

        for (let x = 0; x < this.AllProductsSearch.length; x++) {
          this.AllProducts.push(this.AllProductsSearch[x])
          if (this.AllProducts.length === 100) {
            break;
          }
        }
      }
      if (this.form.controls['ProductSearch'].value.length === 1) {
        for (let x = 0; x < this.AllProductsSearch.length; x++) {
          if (this.AllProductsSearch[x].Product_Name.toString().slice(0, 1) === this.form.controls['ProductSearch'].value.toString().slice(0, 1) ||
            this.AllProductsSearch[x].ProductId.toString().slice(0, 1) === this.form.controls['ProductSearch'].value.toString().slice(0, 1) ||
            this.AllProductsSearch[x].ItemExtra1.toString().slice(0, 1) === this.form.controls['ProductSearch'].value.toString().slice(0, 1)
          ) {
            this.AllProducts.push(this.AllProductsSearch[x])
            if (this.AllProducts.length === 100) {
              break;
            }
          }
        }
      }
      if (this.form.controls['ProductSearch'].value.length === 2) {
        for (let x = 0; x < this.AllProductsSearch.length; x++) {
          if (this.AllProductsSearch[x].Product_Name.toString().slice(0, 2) === this.form.controls['ProductSearch'].value.toString().slice(0, 2) ||
            this.AllProductsSearch[x].ProductId.toString().slice(0, 2) === this.form.controls['ProductSearch'].value.toString().slice(0, 2) ||
            this.AllProductsSearch[x].ItemExtra1.toString().slice(0, 2) === this.form.controls['ProductSearch'].value.toString().slice(0, 2)
          ) {
            this.AllProducts.push(this.AllProductsSearch[x])
            if (this.AllProducts.length === 100) {
              break;
            }
          }
        }
      }
      if (this.form.controls['ProductSearch'].value.length > 2) {
        for (let x = 0; x < this.AllProductsSearch.length; x++) {
          for (let z = 0; z < 50; z++) {
            if (this.AllProductsSearch[x].Product_Name.toString().slice(z, this.form.controls['ProductSearch'].value.length + z) === this.form.controls['ProductSearch'].value.toString().slice(0, this.form.controls['ProductSearch'].value.length) ||
              this.AllProductsSearch[x].ProductId.toString().slice(z, this.form.controls['ProductSearch'].value.length + z) === this.form.controls['ProductSearch'].value.toString().slice(0, this.form.controls['ProductSearch'].value.length) ||
              this.AllProductsSearch[x].ItemBarcode.toString().slice(z, this.form.controls['ProductSearch'].value.length + z) === this.form.controls['ProductSearch'].value.toString().slice(0, this.form.controls['ProductSearch'].value.length) ||
              this.AllProductsSearch[x].ItemExtra1.toString().slice(z, this.form.controls['ProductSearch'].value.length + z) === this.form.controls['ProductSearch'].value.toString().slice(0, this.form.controls['ProductSearch'].value.length)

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
  }
  //==========================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //==========================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>


}
