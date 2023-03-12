import { DOCUMENT } from '@angular/common';
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import {decompress} from 'lz-string';
import { BehaviorSubject, fromEvent, Observable, Subscription } from 'rxjs';
import { StoreService } from 'src/app/services/store.service';

@Component({
  selector: 'app-admin-goals',
  templateUrl: './admin-goals.component.html',
  styleUrls: ['./admin-goals.component.scss']
})
export class AdminGoalsComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, public _acr:ActivatedRoute) { }

  goalsArrayDisplay

  goals = []
  goals$ = new BehaviorSubject(this.goals)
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

  isAgents = location.pathname.includes('agents')
  isClients = location.pathname.includes('clients')

  document = document

  Months = ["ינואר", "פברואר", "מרץ", "אפריל", "מאי", "יוני", "יולי", "אוגוסט", "ספטמבר", "אוקטובר", "נובמבר", "דצמבר"]

  history=history

  ngOnInit(): void {

    this.isAgents = this._acr.snapshot.queryParamMap.get('type') === 'agents'
    this.isClients = this._acr.snapshot.queryParamMap.get('type') === 'clients'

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
    document.body.classList.add('no-scroll')

    this.selectedAgent = this.goals.filter(agents => agents.AgentCode == agentCode)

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

      } else {
        if (!this.isFirstTime) {
          controlsObject[agent.Month] = [agent.Yaad2 || 0, [Validators.min(0)]]
        }
      }
      this.goalsForm = this._fb.group(controlsObject)
    }
    console.log(controlsObject)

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
    }

    this.infoSendingMessage = 'נתונים עודכנו בהצלחה! ניתן לסגור את החלון כעת.'
    this.getGoalsAndUpdate()

  }

  getGoalsAndUpdate() {

    if (this.isAgents){
      this.getAgentGoals()
      return
    }

    this.getClientsGoals();

  }

  getAgentGoals(){
    this._ss.getAgentsGoals(this.agentsToGet).subscribe({next:(res: any) => {

     this.goals = res.recordset
      let arr  =
        this.goals.reduce((prev, curr) => {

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
      arr = arr.map(gl => {
        if (gl.total && gl.currentYearGoal) {
          gl.advancementPercentage = (gl.total / gl.currentYearGoal) * 100
        }
        if (gl.total && gl.lastYearTotal) {
          gl.growthPercentage = (gl.total / gl.lastYearTotal) * 100
        }
        return gl
      })

      this.goals$.next(arr)


    }, error:err => {
      alert('שגיאת תקשורת, אנא נסה שנית מאוחר יותר.')
      this.history.back();
    }})
  }

  getClientsGoals(){

  }
}
