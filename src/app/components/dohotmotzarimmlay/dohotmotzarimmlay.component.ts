
import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { compress, decompress } from 'lz-string';

@Component({
  selector: 'app-dohotmotzarimmlay',
  templateUrl: './dohotmotzarimmlay.component.html',
  styleUrls: ['./dohotmotzarimmlay.component.css']
})
export class DohotmotzarimmlayComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) { }

  toogleInput = false;
  showFilterPopup = false;
  searchActive = false;

  public form: FormGroup
  public AllProducts
  public AllProductsSearch

  public MlayOne = true
  public IdOne = false
  public NameOne = false
  public PriceOne = false

  public toogleInputNew = false

  public Mlayres

  public Loading = false

  reportSearch = null

  nameLengthAverage = 0

  windowWidth = window.innerWidth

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

    }
    )


    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {

      this._ss.UserNameConnected = localStorage.getItem('UserName')
      this._ss.AgentIdConnected = localStorage.getItem('AgentId')
    } else {
      this.router.navigate(['login'])
    }

    if (localStorage.getItem('AllProducts') !== null) {

      this.Loading = true

      this.AllProducts = decompress(localStorage.getItem('AllProducts'))
      this.AllProducts = JSON.parse(this.AllProducts)

      console.log(this.AllProducts);

      for (let z = 0; z < this.AllProducts.length; z++) {
        let str = this.AllProducts[z].Product_Name
        let strid = this.AllProducts[z].ProductId
        this.AllProducts[z].Product_Name = str.toString().toLowerCase()
        this.AllProducts[z].ProductId = strid.toString().toLowerCase()

        this.nameLengthAverage += this.AllProducts[z].Product_Name.length

        // if (this.AllProducts[z].Product_Name.length > this.nameLengthAverage) this.nameLengthAverage = this.AllProducts[z].Product_Name.length

      }

      this.nameLengthAverage = Math.ceil( this.nameLengthAverage/this.AllProducts.length)


      // Take Of / And r For Tires Up //
      if (this._ss.CustomerInformation.CustExtra5 === "1") {
        for (let x = 0; x < this.AllProducts.length; x++) {

          this.AllProducts[x].Product_NameD = this.AllProducts[x].Product_Name
          this.AllProducts[x].Product_Name = this.AllProducts[x].Product_Name.replace(/[/xr\-\+]/gi,'')

          // for (let y = 0; y < this.AllProducts[x].Product_Name.length; y++) {
          //   if (this.AllProducts[x].Product_Name.toString().slice(y, y + 1) === "/") {
          //     this.AllProducts[x].Product_Name = this.AllProducts[x].Product_Name.slice(0, y) + this.AllProducts[x].Product_Name.slice(y + 1, this.AllProducts[x].Product_Name.length);
          //   }
          // }
        }
        // for (let x = 0; x < this.AllProducts.length; x++) {
        //   for (let y = 0; y < this.AllProducts[x].Product_Name.length; y++) {
        //     if (this.AllProducts[x].Product_Name.toString().slice(y, y + 1) === "r") {
        //       this.AllProducts[x].Product_Name = this.AllProducts[x].Product_Name.slice(0, y) + this.AllProducts[x].Product_Name.slice(y + 1, this.AllProducts[x].Product_Name.length);

        //     }
        //   }
        // }
      }
      ///// Take Of / And r For Tires Down/////

      this._ss.RefreshMlayServiceDefault1().subscribe(
        res => {

          this.Mlayres = res
          this.Mlayres = this.Mlayres.recordset
          for (let x = 0; x < this.AllProducts.length; x++) {
            for (let y = 0; y < this.Mlayres.length; y++) {
              if (this.Mlayres[y].it === this.AllProducts[x].ProductId) {
                this.AllProducts[x].Stock = this.Mlayres[y].mly
              }
            }
          }

          this.AllProductsSearch = this.AllProducts

          setTimeout(() => {
            this.SortMlay()
            this.Loading = false
          }, 1000);


        }, err => {

          this.AllProductsSearch = this.AllProducts

          setTimeout(() => {
            this.SortMlay()
            this.Loading = false
          }, 1000);

        }
      )


    } else {
      this.router.navigate(['clients'])
    }

  }

  trackByFnProduct(ap) {
    return ap.ProductId
  }


  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

  public BackToDohot() {
    this.router.navigate(['dohotmotzarim'])
  }

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

  public SortMlay() {

    this.IdOne = false
    this.NameOne = false
    this.PriceOne = false


    if (this.MlayOne === false) {
      this.AllProducts.sort(function (a, b) {
        return a.Stock - b.Stock;
      });
      this.MlayOne = true
    } else {
      this.AllProducts.sort(function (a, b) {
        return b.Stock - a.Stock;
      });
      this.MlayOne = false
    }

  }

  public SortName() {

    this.MlayOne = false
    this.IdOne = false
    this.PriceOne = false


    if (this.NameOne === false) {
      this.AllProducts.sort((a,b)=>new Intl.Collator('he').compare(  a.Product_Name,b.Product_Name));
    } else {
      this.AllProducts.sort((a,b)=>new Intl.Collator('he').compare(  b.Product_Name,a.Product_Name));
    }

    this.NameOne = !this.NameOne

  }

  public SortId() {

    this.MlayOne = false
    this.NameOne = false
    this.PriceOne = false


    if (this.IdOne === false) {
      this.AllProducts.sort((a,b)=>new Intl.Collator('he').compare(a.ProductId,b.ProductId));
    } else {
      this.AllProducts.sort((a,b)=>new Intl.Collator('he').compare(b.ProductId,a.ProductId));
    }

    this.IdOne = !this.IdOne

  }

  sortPrice(){

    this.IdOne = false
    this.NameOne = false
    this.MlayOne = false


    if (this.PriceOne === false) {
      this.AllProducts.sort(function (a, b) {
        return a.Price - b.Price;
      });

    } else {
      this.AllProducts.sort(function (a, b) {
        return b.Price - a.Price;
      });
    }

    this.PriceOne = !this.PriceOne
  }

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>


  searchFocus(value): void {
    this.searchActive = value;
  }


  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>


  public SearchClear() {

    this.AllProducts = []

    for (let x = 0; x < this.AllProductsSearch.length; x++) {

      this.AllProducts.push(this.AllProductsSearch[x])

    }
    this.toogleInputNew = false
    this.form.reset()

  }

  public toogleInputFunction() {
    this.toogleInputNew = true
  }

  public SearchProducts() {

    this.toogleInputNew = true
    window.scrollTo(0, 0);

    this.AllProducts = []

    if (this.form.controls['ProductSearch'].value === "" || this.form.controls['ProductSearch'].value.length === 0) {

      for (let x = 0; x < this.AllProductsSearch.length; x++) {
        if (this.AllProducts.length < 100) {
          this.AllProducts.push(this.AllProductsSearch[x])
        }

      }
      this.toogleInputNew = false


    }
    if (this.form.controls['ProductSearch'].value.length === 1) {
      for (let x = 0; x < this.AllProductsSearch.length; x++) {
        if (this.AllProductsSearch[x].Product_Name.toString().slice(0, 1) === this.form.controls['ProductSearch'].value.toString().slice(0, 1) ||
          this.AllProductsSearch[x].ProductId.toString().slice(0, 1) === this.form.controls['ProductSearch'].value.toString().slice(0, 1)
        ) {

          if (this.AllProducts.length < 100) {
            this.AllProducts.push(this.AllProductsSearch[x])
          }

        }
      }
    }
    if (this.form.controls['ProductSearch'].value.length === 2) {
      for (let x = 0; x < this.AllProductsSearch.length; x++) {
        if (this.AllProductsSearch[x].Product_Name.toString().slice(0, 2) === this.form.controls['ProductSearch'].value.toString().slice(0, 2) ||
          this.AllProductsSearch[x].ProductId.toString().slice(0, 2) === this.form.controls['ProductSearch'].value.toString().slice(0, 2)
        ) {

          if (this.AllProducts.length < 100) {
            this.AllProducts.push(this.AllProductsSearch[x])
          }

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

              if (this.AllProducts.length < 100) {
                this.AllProducts.push(this.AllProductsSearch[x])
              }
            }

          }
        }
      }
    }
    if (this.AllProducts.length === 0) {

    }

    //-------------------->
  }
  //==========================================================================================================================================================>
  //SEARCH ALL PRODUCTS // DOWN
  //==========================================================================================================================================================>

}
