import { DOCUMENT } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import {decompress} from 'lz-string';
import { fromEvent, Observable, Subscription } from 'rxjs';
import { StoreService } from 'src/app/services/store.service';

@Component({
  selector: 'app-admin-goals',
  templateUrl: './admin-goals.component.html',
  styleUrls: ['./admin-goals.component.scss']
})
export class AdminGoalsComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, @Inject(DOCUMENT) public document: Document) { }

  goalsArrayResponse
  goalsArrayDisplay
  year = (new Date()).getFullYear()
  shouldShowEditPopup = false
  goalsForm: FormGroup
  windowWidth
  resizeObservable$: Observable<Event>
  resizeSubscription$: Subscription = new Subscription()

  selectedAgent
  totalYaad = 0
  totalLastYearSales = 0
  totalYaad2 = 0

  isFirstTime = true

  isSendingInfo = false
  infoSendingMessage = "מעדכן"

  agentsToGet = []

  Months = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"]

  history=history

  ngOnInit(): void {
    if (this._ss.CustomerInformation === null) {
      if (localStorage.getItem("CustomerInformation") !== null) {
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
        this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
      } else {
        alert('קרתה שגיאה בקריאת נתונים')
        this.router.navigate(['admin'])
      }
    }

    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {

      this._ss.UserNameConnected = localStorage.getItem('UserName')
      this._ss.AgentIdConnected = localStorage.getItem('AgentId')
    } else {
      this.router.navigate(['login'])
    }

    this.windowWidth = window.innerWidth
    this.resizeObservable$ = fromEvent(window, 'resize')
    this.resizeSubscription$ = this.resizeObservable$.subscribe((evt: any) => {
      this.windowWidth = evt.currentTarget.innerWidth;
    })

    if (this._ss.CustomerInformation.Submanagers == '1'){

      if (!this._ss.agentsOfSubmanager.length){

        this._ss.getAdminAgents().subscribe({
          next:res=>{

            if (typeof res == 'string'){
              alert('חלה תקלה בהבאת סוכנים עבור מנהל זה. נסו שנית')
              return
            }

            this.agentsToGet = res.recordset.map(obj=>obj.Agent)
            this.agentsToGet.push(this._ss.AgentIdConnected)

            this.getGoalsAndUpdate()


          },
          error:(err) => {
            alert("שגיאת שרת")
          },
        })

      } else {
        this.agentsToGet = this._ss.agentsOfSubmanager
        this.getGoalsAndUpdate()

    }} else {

      this.getGoalsAndUpdate()
  }




}

  handleEditButton(agentCode) {
    this.document.body.classList.add('no-scroll')

    this.selectedAgent = this.goalsArrayResponse.filter(agents => agents.AgentCode == agentCode)

    this.totalYaad = this.selectedAgent.reduce((a, b) => a + b.Yaad, 0)
    this.totalLastYearSales = this.selectedAgent.reduce((a, b) => a + b.Ltot, 0)
    this.totalYaad2 = this.selectedAgent.reduce((a, b) => a + b.Yaad2, 0)
    this.shouldShowEditPopup = true

    this.isFirstTime = this.selectedAgent.filter(selected => selected.Year == this.year && selected.Yaad).length !== 12

    const controlsObject: any = {}

    console.log(this.selectedAgent[0].Month)

    for (const agent of this.selectedAgent) {

      if (!agent.Yaad) {

        controlsObject[agent.Month] = ["", [Validators.required, Validators.min(0)]]

        // switch (agent.Month.trim()) {
        //   case '01':
        //     controlsObject.january = ["", [Validators.required, Validators.min(0)]]
        //     break;
        //   case '02':
        //     controlsObject.february = ["", [Validators.required, Validators.min(0)]]
        //     break;
        //   case '03':
        //     controlsObject.march = ["", [Validators.required, Validators.min(0)]]
        //     break;
        //   case '04':
        //     controlsObject.april = ["", [Validators.required, Validators.min(0)]]
        //     break;
        //   case '05':
        //     controlsObject.may = ["", [Validators.required, Validators.min(0)]]
        //     break;
        //   case '06':
        //     controlsObject.june = ["", [Validators.required, Validators.min(0)]]
        //     break;
        //   case '07':
        //     controlsObject.july = ["", [Validators.required, Validators.min(0)]]
        //     break;
        //   case '08':
        //     controlsObject.august = ["", [Validators.required, Validators.min(0)]]
        //     break;
        //   case '09':
        //     controlsObject.september = ["", [Validators.required, Validators.min(0)]]
        //     break;
        //   case '10':
        //     controlsObject.october = ["", [Validators.required, Validators.min(0)]]
        //     break;
        //   case '11':
        //     controlsObject.november = ["", [Validators.required, Validators.min(0)]]
        //     break;
        //   case '12':
        //     controlsObject.december = ["", [Validators.required, Validators.min(0)]]
        //     break;

        //   default:
        //     break;
        //}
      } else {
        if (!this.isFirstTime) {
          controlsObject[agent.Month] = [agent.Yaad2 || 0, [Validators.min(0)]]
        }
      }
      console.log(controlsObject)
      this.goalsForm = this._fb.group(controlsObject)
    }

    // public getFormControlName(i) {
    //   let returnValue
    //   switch (i) {
    //     case 0:
    //       returnValue = 'january'
    //       break;
    //     case 1:
    //       returnValue = 'february'
    //       break;
    //     case 2:
    //       returnValue = 'march'
    //       break;
    //     case 3:
    //       returnValue = 'april'
    //       break;
    //     case 4:
    //       returnValue = 'may'
    //       break;
    //     case 5:
    //       returnValue = 'june'
    //       break;
    //     case 6:
    //       returnValue = 'july'
    //       break;
    //     case 7:
    //       returnValue = 'august'
    //       break;
    //     case 8:
    //       returnValue = 'september'
    //       break;
    //     case 9:
    //       returnValue = 'october'
    //       break;
    //     case 10:
    //       returnValue = 'november'
    //       break;
    //     case 11:
    //       returnValue = 'december'
    //       break;

    //     default:
    //       break;
    //   }
    //   return returnValue
  }

  async handleGoalsSubmit() {
    this.isSendingInfo = true

    for (const val of Object.entries(this.goalsForm.value)) {
      if (val[1]) {
        try {
          let custServer = this._ss.CustomerInformation.CustServer
          const url = this.isFirstTime ? '/mobil/admin-goals' : '/mobil/admin-goals-update'
          custServer = custServer + url
          const res = await fetch(`${custServer}/${val[0].trim()}/${val[1]}/${this.selectedAgent[0].AgentCode}`)
          const data = await res.json()
          if (!data?.rowsAffected[0]) throw Error()
          this.infoSendingMessage = this.infoSendingMessage.length < 9 ? this.infoSendingMessage + '.' : 'מעדכן';
        } catch (error) {
          this.isSendingInfo = false
          alert('אירעה שגיאה בעת שליחת נתונים, אנא נסו שנית מאוחר יותר.')
          return
        }
      }
      // this._ss.putGoals(val[0],val[1],this.selectedAgent[0].AgentCode).subscribe(res=>{
      //   this.infoSendingMessage = this.infoSendingMessage.length < 9 ? this.infoSendingMessage + '.' : 'מעדכן';
      // },err=>{})
    }
    this.infoSendingMessage = 'נתונים עודכנו בהצלחה! ניתן לסגור את החלון כעת.'
    this.getGoalsAndUpdate()

  }

  getGoalsAndUpdate() {
    this._ss.getGoals(this.agentsToGet).subscribe({next:(res: any) => {
      console.log(res.recordset)
      this.goalsArrayResponse = res.recordset
      this.goalsArrayDisplay =
        this.goalsArrayResponse.reduce((prev, curr) => {

          const agent = prev.find(arr => arr?.AgentCode == curr.AgentCode)
          if (agent) {
            agent.currentYearGoal += curr.Year == this.year ? (curr.Yaad2 || curr.Yaad) : null
            agent.previousYearGoal += curr.Year == this.year ? null : (curr.Yaad2 || curr.Yaad)
            agent.total += curr.Tot || 0
            agent.lastYearTotal += curr.Ltot || 0
          } else {
            prev.push({
              AgentCode: curr.AgentCode,
              AgentName: curr.AgentName,
              currentYearGoal: curr.Year == this.year ? (curr.Yaad2 || curr.Yaad) : 0,
              previousYearGoal: curr.Year == this.year ? 0 : (curr.Yaad2 || curr.Yaad),
              total: curr.Tot || 0,
              lastYearTotal: curr.Ltot || 0
            })
          }
          return prev
        }, [])
      this.goalsArrayDisplay = this.goalsArrayDisplay.map(gl => {
        if (gl.total && gl.currentYearGoal) {
          gl.advancementPercentage = (gl.total / gl.currentYearGoal) * 100
        }
        if (gl.total && gl.lastYearTotal) {
          gl.growthPercentage = (gl.total / gl.lastYearTotal) * 100
        }
        return gl
      })


    }, error:err => {
      alert('שגיאת תקשורת, אנא נסה שנית מאוחר יותר.')
    }})
  }
}
