import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-clientactiv',
  templateUrl: './clientactiv.component.html',
  styleUrls: ['./clientactiv.component.scss']
})
export class ClientactivComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) { }

  public form: FormGroup
  showActivityProducts = true;
  burgerMenu = false;
  burgerMenuNoScroll = false;
  headerAbsolute = false;
  showLogoutPopup = false;

  public ResAgentActivity

  public ConfirmSentReport = false

  public Reasons

  public TodayDate = new Date()

  public ReasonRemark = ""

  public NewCartBikor

  public Loading = false

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  ngOnInit(): void {

    this._ss.GetAllReportsAgent().subscribe(
      res => {

        this.ResAgentActivity = res
        this.ResAgentActivity = this.ResAgentActivity.recordset

        this._ss.GetAllReportsAgentReasons().subscribe(
          res => {

            this.Reasons = res
            this.Reasons = this.Reasons.recordset

          }
        )
      }
    )



    this.form = this._fb.group({
      Report: ["", Validators.required],
      Reason: ["", Validators.required],
      Status: ["", Validators.required],
    }
    )

  }

  // localStorage.removeItem("knisa"+this._ss.OneClientInfo.ClientId)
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
  public BackToClientCard() {
    // this.router.navigate(['clientcard'])
    history.back()
  }
  //==========================================================================================================================================================>

  public CloseSentReportPopOpen() {

    this.ConfirmSentReport = false

    this.form.reset()

    this.NewCartBikor

  }

  public RemCheck

  public StatusRemark = ""

  public ConfirmBikor() {

    this.Loading = true


    if (this.form.controls['Status'].value === "enter") {
      this.StatusRemark = this.form.controls['Report'].value + " " + "כניסה"
    } else if (this.form.controls['Status'].value === "exit") {
      this.StatusRemark = this.form.controls['Report'].value + " " + "יציאה"
    }

    for (let x = 0; x < this.Reasons.length; x++) {
      if (this.form.controls['Reason'].value === this.Reasons[x].rid) {
        this.ReasonRemark = this.Reasons[x].rds

        break;

      }
    }

    if (this.form.controls['Reason'].value.length === 0) {
      alert("חייב לבחור סיבת אי מכירה")
      this.Loading = false
    } else if (this.form.controls['Status'].value === "") {
      alert("חייב לבחור כניסה או יציאה")
      this.Loading = false
    } else if (this.form.controls['Reason'].value === "5" && this.form.controls['Report'].value.length === 0) {
      alert("חייב להכניס פירוט אי מכירה")
      this.Loading = false
    } else {

      let intDate = +new Date();

      this.NewCartBikor = JSON.stringify(intDate)

      this.NewCartBikor = this.NewCartBikor + "000" + this._ss.AgentIdConnected

      setTimeout(() => {
        this._ss.BikorConfirm({ VisitID: this.NewCartBikor, ClientID: this._ss.OneClientInfo.ClientId, ResonID: this.form.controls['Reason'].value, Remark: this.StatusRemark, PicName: '0', company: this._ss.OneClientInfo.company, Latitude: '0', Longitude: '0', ResDesc: this.ReasonRemark, AgentID: this._ss.AgentIdConnected }).subscribe(
          res => {
            if (res !== 'RequestError') {
              this.Loading = false
              this.ConfirmSentReport = true

            } else {
              alert("ישנה תקלה,אנא נסה שנית")
              this.Loading = false
            }
          }, err => {

            alert("ישנה תקלה,אנא נסה שנית")
            this.Loading = false

          }
        )
      }, 200);
    }

  }

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>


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

  showHideLogoutPopup(value: boolean): void {
    this.showLogoutPopup = value;
  }


  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  //==========================================================================================================================================================>
  //==========================================================================================================================================================>


}
