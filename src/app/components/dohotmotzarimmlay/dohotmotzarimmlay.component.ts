
import { Component, OnInit, HostListener, Inject } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { compress, decompress } from 'lz-string';

@Component({
  selector: 'app-dohotmotzarimmlay',
  templateUrl: './dohotmotzarimmlay.component.html',
  styleUrls: ['./dohotmotzarimmlay.component.css']
})
export class DohotmotzarimmlayComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, @Inject(DOCUMENT) private document: Document) { }

  toogleInput = false;
  showFilterPopup = false;
  searchActive = false;

  public form: FormGroup
  public AllProducts
  public AllProductsSearch

  public MlayOne = true
  public IdOne = false
  public NameOne = false

  public toogleInputNew = false

  public Mlayres

  public Loading = false

  reportSearch = null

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

      for (let z = 0; z < this.AllProducts.length; z++) {
        this.AllProducts[z].Product_Name = this.AllProducts[z].Product_Name.toLowerCase()
        this.AllProducts[z].ProductId = this.AllProducts[z].ProductId.toLowerCase()

        if (this._ss.CustomerInformation.CustExtra5 === "1") {
          // Replace for tires (20020)
          this.AllProducts[z].Product_Name = this.AllProducts[z].Product_Name.replace(/\/|[\dr\d]/gi,"")
        }

      }


      ///// Take Of / And r For Tires Up/////
      // if (this._ss.CustomerInformation.CustExtra5 === "1") {
      //   for (let x = 0; x < this.AllProducts.length; x++) {
      //     this.AllProducts[x].Product_NameD = this.AllProducts[x].Product_Name
      //     for (let y = 0; y < this.AllProducts[x].Product_Name.length; y++) {
      //       if (this.AllProducts[x].Product_Name.toString().slice(y, y + 1) === "/") {
      //         this.AllProducts[x].Product_Name = this.AllProducts[x].Product_Name.slice(0, y) + this.AllProducts[x].Product_Name.slice(y + 1, this.AllProducts[x].Product_Name.length);
      //       }
      //     }
      //   }
      //   for (let x = 0; x < this.AllProducts.length; x++) {
      //     for (let y = 0; y < this.AllProducts[x].Product_Name.length; y++) {
      //       if (this.AllProducts[x].Product_Name.toString().slice(y, y + 1) === "r") {
      //         this.AllProducts[x].Product_Name = this.AllProducts[x].Product_Name.slice(0, y) + this.AllProducts[x].Product_Name.slice(y + 1, this.AllProducts[x].Product_Name.length);

      //       }
      //     }
      //   }
      // }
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

    if (this.NameOne === false) {
      this.AllProducts.sort(function (a, b) {
        return a.Product_Name - b.Product_Name;
      });
      this.NameOne = true
    } else {
      this.AllProducts.sort(function (a, b) {
        return b.Product_Name - a.Product_Name;
      });
      this.NameOne = false
    }

  }

  public SortId() {

    this.MlayOne = false
    this.NameOne = false

    if (this.IdOne === false) {
      this.AllProducts.sort(function (a, b) {
        return a.ProductId - b.ProductId;
      });
      this.IdOne = true
    } else {
      this.AllProducts.sort(function (a, b) {
        return b.ProductId - a.ProductId;
      });
      this.IdOne = false
    }

  }

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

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
