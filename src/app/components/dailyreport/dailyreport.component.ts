import { Component, OnInit, HostListener, Inject } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { decompress } from 'lz-string';

@Component({
  selector: 'app-dailyreport',
  templateUrl: './dailyreport.component.html',
  styleUrls: ['./dailyreport.component.css']
})
export class DailyreportComponent implements OnInit {


  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, @Inject(DOCUMENT) private document: Document) { }

  public form: FormGroup
  public Teudot
  public Loading = true
  public TeudotDetailsEach = []
  public UpdateSystem = false
  public DateUpdate = new Date()
  public Today

  allDoctypeNames = this._ss.allDoctypeNames
  doctypeNamesShrinked = []

  public TotalDay = 0

  public Loading1 = false
  Intl =  Intl
  date = Date

  ngOnInit(): void {

    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
    if (this._ss.CustomerInformation === null) {
      if (localStorage.getItem("CustomerInformation") !== null) {
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
        this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
      }
    }
    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////



    this._ss.CompanyNumForDuplicate = null

    this.form = this._fb.group({
      Date: ["", Validators.required],
    })

    window.scrollTo(0, 0);

    this._ss.Betipul = 0
    this._ss.TeudotDetailsEach = []
    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {

      this._ss.UserNameConnected = localStorage.getItem('UserName')
      this._ss.AgentIdConnected = localStorage.getItem('AgentId')
    } else {
      this.router.navigate(['login'])
    }

    const doctypesFromLocalStorage = localStorage.getItem('AllDocTypesSave')

    if (!this.allDoctypeNames && doctypesFromLocalStorage) {
      this.allDoctypeNames = this._ss.allDoctypeNames =
      JSON.parse(decompress(
        doctypesFromLocalStorage
        ))
    }

    const teudaNames = new Set<string>()

    let len = 0

    const doctypesAvailable = !!this.allDoctypeNames

    if (doctypesAvailable){


      for (const name of this.allDoctypeNames) {
        teudaNames.add(name.DocName)

        if ([...teudaNames].length > len){
          this.doctypeNamesShrinked.push({DocName:name.DocName,DocType:name.DocType})
          len++
        }
      }
    }

    if (this._ss.Teudot === null) {

      this._ss.GetAllOrdersOneAgent().subscribe(
        res => {

          this.Teudot = res
          this.Teudot = this.Teudot.recordset
          this.Today = this.Teudot
          this.Teudot = []
          this._ss.AllTeudotAgent = this.Today

          const doctypes = this.doctypeNamesShrinked.map(dc=>dc.DocType)


          for (let x = 0; x < this.Today.length; x++) {
            if (doctypesAvailable && doctypes.includes(this.Today[x].TeudaType)){
              this.Today[x].Docname = this.doctypeNamesShrinked.find(nm => this.Today[x].TeudaType === nm.DocType).DocName
            }
            if (this.Today[x].TeudaDate.toString().slice(0, 10) === this.DateUpdate.toISOString().toString().slice(0, 10)) {
              this.Teudot.push(this.Today[x])
            }
          }
          this._ss.Teudot = this.Teudot

          for (let x = 0; x < this.Teudot.length; x++) {
            this.TotalDay += this.Teudot[x].TeudaTotalSum
          }

          // this._ss.GetAllTeudotPerAgentReportDetails().subscribe(
          //   res=>{



          //     this._ss.TeudotDetails = res
          //     this._ss.TeudotDetails = this._ss.TeudotDetails.recordset

          //     this.Loading = false
          //     setTimeout(() => {
          //       this.GeneralFunction()
          //     }, 100);

          //       }
          //      )

          this.Loading = false
          setTimeout(() => {
            this.GeneralFunction()
          }, 100);

        }
      )
    } else {
      this.Today = this._ss.AllTeudotAgent
      this.Teudot = this._ss.Teudot
      this.Loading = false
      for (let x = 0; x < this.Teudot.length; x++) {
        this.TotalDay += this.Teudot[x].TeudaTotalSum
      }
      setTimeout(() => {
        this.GeneralFunction()
      }, 100);
    }

  }
  //==========================================================================================================================================================>
  public Changedatatest
  public MoveToTeudaEach(TeudaNum, Status, Company) {
    this.Loading = true

    this._ss.CompanyNumForDuplicate = Company

    if (Status === 0) {
      this._ss.Betipul = 1
    } else {
      this._ss.Betipul = 0
    }

    this._ss.GetTeudotEach(TeudaNum).subscribe(
      res => {

        this.Changedatatest = res
        this.Changedatatest = this.Changedatatest.recordset

        this.Changedatatest = JSON.parse(this.Changedatatest[0].DATAString)
        this._ss.TeudotDetailsEach = this.Changedatatest

        console.log(this.Changedatatest)

        setTimeout(() => {
          this.router.navigate(['dailyreporteach'])
        }, 100);


      }, err => {
        alert("שגיאת שרת")
        this.Loading = false
      }
    )

  }

  //==========================================================================================================================================================>


  public BackToHome() {

    this.router.navigate(['home'])

  }

  public GeneralFunction() {
    // for(let x =0;x<this.Teudot.length;x++){
    //   if(this.Teudot[x].Status === 0){
    //     this.document.getElementById("Status"+this.Teudot[x].TeudaNum).innerHTML = "בטיפול"
    //     this.document.getElementById("Status"+this.Teudot[x].TeudaNum).style.color = " #59C4F2"

    //   }
    // }
  }

  public Refresh() {
    this._ss.TeudotDetails = null
    this._ss.Teudot = null
    window.location.reload()
  }

  public AskRefresh() {
    this.UpdateSystem = true
  }

  public NoUpdate() {
    this.UpdateSystem = false
  }

  public DateChange() {
    this.Teudot = []
    this.TotalDay = 0

    for (let x = 0; x < this.Today.length; x++) {
      if (this.Today[x].TeudaDate.toString().slice(0, 10) === this.form.controls['Date'].value) {
        this.Teudot.push(this.Today[x])
      }
      this._ss.Teudot = this.Teudot
    }

    for (let x = 0; x < this.Teudot.length; x++) {
      this.TotalDay += this.Teudot[x].TeudaTotalSum
    }

  }

  //==========================================================================================================================================================>
  show: { [key: number]: boolean } = {};

  public indexClose = null

  openSelect(index: number) {

    if (this.indexClose !== null && this.indexClose !== index) {
      this.show[this.indexClose] = false
    }

    if (this.show[index] === false) {
      this.show[index] = true;

    } else {

      this.show[index] = false;

    }

    setTimeout(() => {

      this.indexClose = index

    }, 100);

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

}










