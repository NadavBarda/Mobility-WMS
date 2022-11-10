import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';

@Component({
  selector: 'app-clientactiv3',
  templateUrl: './clientactiv3.component.html',
  styleUrls: ['./clientactiv3.component.scss']
})
export class Clientactiv3Component implements OnInit {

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

  public TodayDate

  public ReasonRemark = ""

  public NewCartBikor

  public Loading = false

  public ShowExit = false

  public BikorString

  public KnisaTime

  public PendingBikor
  public FinishBikor


  ngOnInit(): void {

    if (this._ss.OneClientInfo === null) {
      this.router.navigate(['clients'])
    } else {

      if (localStorage.getItem("knisa" + this._ss.OneClientInfo.ClientId) !== null) {

        this.ShowExit = true

        this.KnisaTime = localStorage.getItem("knisa" + this._ss.OneClientInfo.ClientId)

        this.KnisaTime = JSON.parse(this.KnisaTime)

      }

      this.PendingBikor = []
      if (localStorage.getItem('PendingBikor') !== null) {

        this.PendingBikor = localStorage.getItem('PendingBikor')
        this.PendingBikor = JSON.parse(this.PendingBikor)

      }

      this.FinishBikor = []
      if (localStorage.getItem('FinishBikor') !== null) {

        this.FinishBikor = localStorage.getItem('FinishBikor')
        this.FinishBikor = JSON.parse(this.FinishBikor)

      }

      if (localStorage.getItem("SavedExit" + this._ss.OneClientInfo.ClientId) !== null) {
        var save = localStorage.getItem("SavedExit" + this._ss.OneClientInfo.ClientId)

        save = JSON.parse(save)

        this.Loading = true
        setTimeout(() => {
          this._ss.BikorConfirmnew(save).subscribe(
            res => {

              if (res !== 'RequestError') {
                this.Loading = false
                this.ConfirmSentReport = true
                localStorage.removeItem("knisa" + this._ss.OneClientInfo.ClientId)
                localStorage.removeItem("SavedExit" + this._ss.OneClientInfo.ClientId)

                this.FinishBikor.push({ Exit: this._ss.OneClientInfo.ClientId })
                localStorage.setItem("FinishBikor", JSON.stringify(this.FinishBikor))

                this.PendingBikor.splice(this.PendingBikor.indexOf(this.PendingBikor.find(ob => ob.Knisa === this._ss.OneClientInfo.ClientId)), 1);
                localStorage.setItem("PendingBikor", JSON.stringify(this.PendingBikor))


              } else {
                alert("ישנה תקלה,אנא נסה שנית מאוחר יותר - ביקור נשמר")
                this.Loading = false

                var save = {
                  VisitID: this.NewCartBikor,
                  ClientID: this._ss.OneClientInfo.ClientId,
                  ResonID: this.form.controls['Reason'].value,
                  Remark: this.StatusRemark, PicName: '0',
                  company: this._ss.OneClientInfo.company,
                  Latitude: '0',
                  Longitude: '0',
                  ResDesc: this.ReasonRemark,
                  AgentID: this._ss.AgentIdConnected,
                  ClientName: this._ss.OneClientInfo.Client_Name,
                  DATAString: JSON.stringify(this.BikorString)

                }

                localStorage.setItem("SavedExit" + this._ss.OneClientInfo.ClientId, JSON.stringify(save))


              }

            }, err => {

              alert("ישנה תקלה,אנא נסה שנית מאוחר יותר - ביקור נשמר")
              this.Loading = false
              var save = {
                VisitID: this.NewCartBikor,
                ClientID: this._ss.OneClientInfo.ClientId,
                ResonID: this.form.controls['Reason'].value,
                Remark: this.StatusRemark, PicName: '0',
                company: this._ss.OneClientInfo.company,
                Latitude: '0',
                Longitude: '0',
                ResDesc: this.ReasonRemark,
                AgentID: this._ss.AgentIdConnected,
                ClientName: this._ss.OneClientInfo.Client_Name,
                DATAString: JSON.stringify(this.BikorString)

              }

              localStorage.setItem("SavedExit" + this._ss.OneClientInfo.ClientId, JSON.stringify(save))


            }
          )
        }, 200);



      } else {
        if (localStorage.getItem('reasonsbikor') !== null) {
          this.Reasons = localStorage.getItem('reasonsbikor')
          this.Reasons = JSON.parse(this.Reasons)
          console.log(this.Reasons);

        }
        this._ss.GetAllReportsAgentnew().subscribe(
          res => {

            this.ResAgentActivity = res
            this.ResAgentActivity = this.ResAgentActivity.recordset

            this._ss.GetAllReportsAgentReasons().subscribe(
              res => {

                this.Reasons = res
                this.Reasons = this.Reasons.recordset
                localStorage.setItem('reasonsbikor', JSON.stringify(this.Reasons))

              }
            )
          }
        )
      }

      this.form = this._fb.group({
        Report: ["", Validators.required],
        Reason: ["", Validators.required],
        Status: ["", Validators.required],
      }
      )

    }

  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  public Knisa() {
    this.TodayDate = new Date()
    localStorage.setItem("knisa" + this._ss.OneClientInfo.ClientId, JSON.stringify(this.TodayDate))

    alert(" כניסה ללקוח " + this._ss.OneClientInfo.Client_Name + " בשעה " + this.TodayDate.toString().slice(15, 24))

    this.PendingBikor.push({ Knisa: this._ss.OneClientInfo.ClientId })

    localStorage.setItem("PendingBikor", JSON.stringify(this.PendingBikor))

    this.router.navigate(['clientcard'])
  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>

  public CloseSentReportPopOpen() {

    this.ConfirmSentReport = false

    this.form.reset()

    this.NewCartBikor

    this.router.navigate(['clientcard'])

  }

  public RemCheck

  public StatusRemark = ""

  public ExitTime
  public ConfirmBikor() {

    this.ExitTime = JSON.stringify(new Date())

    this.Loading = true

    this.StatusRemark = this.form.controls['Report'].value

    for (let x = 0; x < this.Reasons.length; x++) {
      if (this.form.controls['Reason'].value === this.Reasons[x].rid) {
        this.ReasonRemark = this.Reasons[x].rds
        break;
      }
    }

    if (this.form.controls['Reason'].value === "5" && this.form.controls['Report'].value.length === 0) {
      alert("חייב להכניס פירוט אי מכירה")
      this.Loading = false
    } else {

      let intDate = +new Date();

      this.NewCartBikor = JSON.stringify(intDate)

      this.NewCartBikor = this.NewCartBikor + "000" + this._ss.AgentIdConnected

      this.BikorString = {

        Enter: this.KnisaTime,
        Exit: this.ExitTime,
        VisitID: this.NewCartBikor,
        ClientID: this._ss.OneClientInfo.ClientId,
        ResonID: this.form.controls['Reason'].value,
        Remark: this.StatusRemark,
        PicName: '0',
        company: this._ss.OneClientInfo.company,
        Latitude: '0',
        Longitude: '0',
        ResDesc: this.ReasonRemark,
        AgentID: this._ss.AgentIdConnected,
        ClientName: this._ss.OneClientInfo.Client_Name,

      }

      setTimeout(() => {
        this._ss.BikorConfirmnew({
          VisitID: this.NewCartBikor,
          ClientID: this._ss.OneClientInfo.ClientId,
          ResonID: this.form.controls['Reason'].value,
          Remark: this.StatusRemark, PicName: '0',
          company: this._ss.OneClientInfo.company,
          Latitude: '0',
          Longitude: '0',
          ResDesc: this.ReasonRemark,
          AgentID: this._ss.AgentIdConnected,
          ClientName: this._ss.OneClientInfo.Client_Name,
          DATAString: JSON.stringify(this.BikorString)

        }).subscribe(
          res => {

            if (res !== 'RequestError') {
              this.Loading = false
              this.ConfirmSentReport = true
              localStorage.removeItem("knisa" + this._ss.OneClientInfo.ClientId)

              this.FinishBikor.push({ Exit: this._ss.OneClientInfo.ClientId })
              localStorage.setItem("FinishBikor", JSON.stringify(this.FinishBikor))

              this.PendingBikor.splice(this.PendingBikor.indexOf(this.PendingBikor.find(ob => ob.Knisa === this._ss.OneClientInfo.ClientId)), 1);
              localStorage.setItem("PendingBikor", JSON.stringify(this.PendingBikor))


            } else {
              alert("ישנה תקלה,אנא נסה שנית")
              this.Loading = false

              var save = {
                VisitID: this.NewCartBikor,
                ClientID: this._ss.OneClientInfo.ClientId,
                ResonID: this.form.controls['Reason'].value,
                Remark: this.StatusRemark, PicName: '0',
                company: this._ss.OneClientInfo.company,
                Latitude: '0',
                Longitude: '0',
                ResDesc: this.ReasonRemark,
                AgentID: this._ss.AgentIdConnected,
                ClientName: this._ss.OneClientInfo.Client_Name,
                DATAString: JSON.stringify(this.BikorString)

              }

              localStorage.setItem("SavedExit" + this._ss.OneClientInfo.ClientId, JSON.stringify(save))


            }

          }, err => {

            alert("ישנה תקלה,אנא נסה שנית")
            this.Loading = false
            var save = {
              VisitID: this.NewCartBikor,
              ClientID: this._ss.OneClientInfo.ClientId,
              ResonID: this.form.controls['Reason'].value,
              Remark: this.StatusRemark, PicName: '0',
              company: this._ss.OneClientInfo.company,
              Latitude: '0',
              Longitude: '0',
              ResDesc: this.ReasonRemark,
              AgentID: this._ss.AgentIdConnected,
              ClientName: this._ss.OneClientInfo.Client_Name,
              DATAString: JSON.stringify(this.BikorString)

            }
            localStorage.setItem("SavedExit" + this._ss.OneClientInfo.ClientId, JSON.stringify(save))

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
  //==========================================================================================================================================================>
  public BackToClientCard() {
    // this.router.navigate(['clientcard'])
    history.back()
  }
  //==========================================================================================================================================================>
  //==========================================================================================================================================================>


}
