
import { Component, OnInit, Inject,OnDestroy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { decompress } from 'lz-string';
import {Subject, takeUntil,BehaviorSubject, Observable} from 'rxjs'

@Component({
  selector: 'app-dohotbizoimagent',
  templateUrl: './dohotbizoimagent.component.html',
  styleUrls: ['./dohotbizoimagent.component.css']
})
export class DohotbizoimagentComponent implements OnInit, OnDestroy {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, @Inject(DOCUMENT) private document: Document) { }

  toogleInput = false;
  showFilterPopup = false;
  searchActive = false;

  public form: FormGroup
  public AllProducts
  public AllProductsSearch
  public Bizoim = []

  public BizoimCompany

  public toogleInputNew = false
  public ShowCompanys = null
  public HasMultipleCompanys
  reportSearch = null

  monthly = [];
  monthly$ = new BehaviorSubject<any[]>(this.monthly);

  loading = false

  destroy$ = new Subject<void>()

  total$:BehaviorSubject<number>
  average$:BehaviorSubject<number>

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

  ngOnInit(): void {

    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
    if (this._ss.CustomerInformation === null) {
      if (localStorage.getItem("CustomerInformation") !== null) {
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
        this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
      }
    }
    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

    this.HasMultipleCompanys = localStorage.getItem("HasMultipleCompanys")

    if (this.HasMultipleCompanys === "2") {

      if (localStorage.getItem("ShowCompanys") !== null) {

        this.ShowCompanys = localStorage.getItem('ShowCompanys')
        this.ShowCompanys = JSON.parse(this.ShowCompanys)

      } else {
        this._ss.GetComppanys().subscribe(
          res => {
            this.ShowCompanys = res
            this.ShowCompanys = this.ShowCompanys.recordset
            localStorage.setItem('ShowCompanys', JSON.stringify(this.ShowCompanys))

          }
        )
      }

    }

    window.scrollTo(0, 0);

    this.form = this._fb.group({
      Company: ["", Validators.required],

    }
    )

    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {

      this._ss.UserNameConnected = localStorage.getItem('UserName')
      this._ss.AgentIdConnected = localStorage.getItem('AgentId')

      this._ss.GetBizoim().subscribe(
        res => {

          this.BizoimCompany = res
          this.BizoimCompany = this.BizoimCompany.recordset

          for (let x = 0; x < this.BizoimCompany.length; x++) {
            if (this.BizoimCompany[x].cm === 1) {
              this.Bizoim.push(this.BizoimCompany[x])
            }
          }

          const biz = this.Bizoim
          this.total$ = new BehaviorSubject(biz.reduce((p, c) => p + c.Tot, 0))
          this.average$ = new BehaviorSubject(biz.reduce((p, c) => p + c.Tot, 0) / this.Bizoim.length)

          // Bizoim With Only With Relevant Months


          // this.Bizoim.push({
          //   MM:'ממוצע',
          //   Tot:biz.reduce((prev,curr)=>prev + +(curr.Tot||0), 0) / biz.length,
          //   Ltot:biz.reduce((prev,curr)=>prev + +(curr.Ltot||0), 0) / biz.length,
          //   Ahuz:biz.reduce((prev,curr)=>prev + +(curr.Ahuz||0), 0) / biz.length,
          // })

          // if (this._ss.CustomerInformation.CustChange3 === '1'){
          //   this.Bizoim[this.Bizoim.length - 1].Yaad2 = biz.reduce((prev,curr)=>prev + +(curr.Yaad2||curr.Yaad||0), 0) / (biz.length)
          // }



          // this.Bizoim.push({
          //   MM:'סה"כ',
          //   Tot:biz.reduce((prev,curr)=>prev + +(curr.Tot||0), 0),
          //   Ltot:biz.reduce((prev,curr)=>prev + +(curr.Ltot||0), 0),
          //   Ahuz:biz.reduce((prev,curr)=>prev + +(curr.Ahuz||0), 0),
          // })

          // if (this._ss.CustomerInformation.CustChange3 === '1'){
          //   this.Bizoim[this.Bizoim.length - 1].Yaad2 = biz.reduce((prev,curr)=>prev + +(curr.Yaad2||curr.Yaad||0), 0)
          // }



        }
      )

    } else {
      this.router.navigate(['login'])
    }

    if (localStorage.getItem('AllProducts') !== null) {

      this.AllProducts = decompress(localStorage.getItem('AllProducts'))
      this.AllProducts = JSON.parse(this.AllProducts)
      this.AllProductsSearch = this.AllProducts
    } else {
      this.router.navigate(['clients'])
    }



  }

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()

  }

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  public AH = false
  public TYA = false
  public lYA = false

  public SortAhoz() {

    if (this.AH === false) {
      this.Bizoim.sort(function (a, b) {
        return b.Ahuz - a.Ahuz;
      });

      this.AH = true

    } else {

      this.Bizoim.sort(function (a, b) {
        return a.Ahuz - b.Ahuz;
      });

      this.AH = false

    }

  }

  public SortThisYear() {

    if (this.TYA === false) {
      this.Bizoim.sort(function (a, b) {
        return b.Tot - a.Tot;
      });

      this.TYA = true

    } else {

      this.Bizoim.sort(function (a, b) {
        return a.Tot - b.Tot;
      });

      this.TYA = false

    }

  }

  public SortLastYear() {

    if (this.lYA === false) {
      this.Bizoim.sort(function (a, b) {
        return b.Ltot - a.Ltot;
      });

      this.lYA = true

    } else {

      this.Bizoim.sort(function (a, b) {
        return a.Ltot - b.Ltot;
      });

      this.lYA = false

    }

  }

  public ChangeCompany() {

    this.Bizoim = []

    for (let x = 0; x < this.BizoimCompany.length; x++) {
      if (this.BizoimCompany[x].cm === JSON.parse(this.form.controls['Company'].value)) {
        this.Bizoim.push(this.BizoimCompany[x])
      }
    }
    this.refreshSubjects('bizoim')

  }

  First = true
  Second = false


  monthPicked(mm, YY, cm) {

    this.First = false
    this.Second = true

    this.loading = true

    this._ss.AdminAgentsSalesFourth(mm, YY, this._ss.AgentIdConnected, cm).subscribe(
      (res:any) => {

        this.monthly = res.recordset

        for (let x = 0; x < this.monthly.length; x++) {
          this.monthly[x].Client_Name = this.monthly[x].cn
          this.monthly[x].ClientId = this.monthly[x].Cl
        }
        this.monthly$.next(this.monthly)

        this.refreshSubjects('month')

        this.loading = false

      }, err => {
        alert("ישנה תקלה בשרת")
        history.back()
      }
    )


  }


  refreshSubjects(val:'month'|'bizoim'){


    if (val === 'month'){
      this.total$.next(this.monthly.reduce((p, c) => p + c.tot, 0))
      this.average$.next(this.monthly.reduce((p, c) => p + c.tot, 0) / this.monthly.length)

    }

    if (val === 'bizoim'){
    const biz = this.Bizoim.slice(0, new Date().getMonth()+1)

    this.total$.next(biz.reduce((p, c) => p + c.Tot, 0))
    this.average$.next(biz.reduce((p, c) => p + c.Tot, 0) / biz.length)
    }
  }

  handleBack(){
    if (this.First === false){
      this.First = true
      this.Second = false
      this.refreshSubjects('bizoim')
      return
    }

    if (this.First === true){
      history.back()
    }
  }

  sortArr = [true, true, true, false];

	sort(valueToSortBy: string, arrayToSort: string) {
		const opt: Intl.CollatorOptions = { numeric: true, sensitivity: 'base' };
		let bool: boolean, i: number;

		switch (valueToSortBy) {
			case 'tot':
				i = 0;
				break;
			case 'ltot':
				i = 1;
				break;
			case 'ahuz':
				i = 2;
				break;
			case 'cn':
				i = 3;
				break;

			default:
				console.log('I should never return');
				return;
		}
		bool = this.sortArr[i];
		this.sortArr = this.sortArr.map(_ => false);

		this.sortArr[0] = bool;

		if (bool) {
			this[arrayToSort].sort((a, b) => new Intl.Collator('he', opt).compare(b[valueToSortBy], a[valueToSortBy]));
		} else {
			this[arrayToSort].sort((a, b) => new Intl.Collator('he', opt).compare(a[valueToSortBy], b[valueToSortBy]));
		}

		this.sortArr[i] = !bool;
	}


}
//=====================================================================================================================================================================================================================================================================>
//=====================================================================================================================================================================================================================================================================>