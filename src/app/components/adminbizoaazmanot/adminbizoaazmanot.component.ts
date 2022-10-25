import { Component, OnInit, Inject } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import {decompress} from 'lz-string';

@Component({
  selector: 'app-adminbizoaazmanot',
  templateUrl: './adminbizoaazmanot.component.html',
  styleUrls: ['./adminbizoaazmanot.component.css']
})
export class AdminbizoaazmanotComponent implements OnInit {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, @Inject(DOCUMENT) private document: Document) { }

  public AdminSeeAgents
  public AgentPerDate
  public AgentPerDateOne
  public AdminSeeAgentsMain
  public form: FormGroup
  public TodayDate = new Date()

  shouldShowCompanies:number = 0

  agentsToGet = []

  //==============================================================================================================================================>

  ngOnInit(): void {

    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////
    if (this._ss.CustomerInformation === null) {
      if (localStorage.getItem("CustomerInformation") !== null) {
        this._ss.CustomerInformation = decompress(localStorage.getItem('CustomerInformation'))
        this._ss.CustomerInformation = JSON.parse(this._ss.CustomerInformation)
      }
    }

    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {

      this._ss.UserNameConnected = localStorage.getItem('UserName')
      this._ss.AgentIdConnected = localStorage.getItem('AgentId')
    } else {
      this.router.navigate(['login'])
    }
    //////////////////// ---------- CLIENT INFORMATION ---------- ////////////////////

    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {

      this.form = this._fb.group({
        Date: ["", Validators.required],
      })

      this._ss.UserNameConnected = localStorage.getItem('UserName')
      this._ss.AgentIdConnected = localStorage.getItem('AgentId')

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

              this.getAgentList()


            },
            error:(err) =>  {
              alert("שגיאת שרת")
            },
          })

        } else {
          this.agentsToGet = this._ss.agentsOfSubmanager
          this.getAgentList()

        }

      } else {
        this.getAgentList()
    }

    } else {

      this.router.navigate(['login'])

    }

  }

  //==============================================================================================================================================>
  public Total = 0

  public ChooseDate() {

    this.Total = 0

    this.AdminSeeAgents = []

    for (let x = 0; x < this.AdminSeeAgentsMain.length; x++) {

      if (this.AdminSeeAgentsMain[x].td.toString().slice(0, 10) === this.form.controls['Date'].value) {
        this.AdminSeeAgents.push(this.AdminSeeAgentsMain[x])
        this.Total += this.AdminSeeAgentsMain[x].sum1

      }

    }

  }

  public ResetDate() {
    this.AdminSeeAgents = this.AdminSeeAgentsMain
  }

  public First = true
  public Second = false
  public Third = false
  public Fourth = false

  public BackToAdmin() {

    if (this.First === true) {
      // this.router.navigate(['admin'])
      history.back()
    }

    if (this.Second === true) {
      this.First = true
      this.Second = false

    }

    if (this.Third === true) {
      this.Second = true
      this.Third = false

    }

    if (this.Fourth === true) {
      this.Third = true
      this.Fourth = false

    }

  }
  //==============================================================================================================================================>

  public GetSpecificAgentAndDay(ag, td, cm) {

    this.First = false
    this.Second = true
    this.AgentPerDate = []

    this._ss.GetSpecificAgentAndDayService(ag, td, cm).subscribe(
      res => {

        this.AgentPerDate = res
        this.AgentPerDate = this.AgentPerDate.recordset
      }
    )

  }
  //==============================================================================================================================================>
  public GetOneAzmanaAgentAdmonDate(tn) {

    this.Second = false
    this.Third = true
    this.AgentPerDateOne = []

    this._ss.GetOneAzmanaAgentAdmonDateService(tn).subscribe(
      res => {

        this.AgentPerDateOne = res
        this.AgentPerDateOne = this.AgentPerDateOne.recordset
      }
    )

  }

  getAgentList(){
    this._ss.GetAgentsList(this.agentsToGet).subscribe(
      res => {

        this.AdminSeeAgents = res
        this.AdminSeeAgents = this.AdminSeeAgents.recordset
        this.AdminSeeAgentsMain = this.AdminSeeAgents

        const companiesSet:Set<number> = new Set()

        for (let x = 0; x < this.AdminSeeAgentsMain.length; x++) {

          // Boy do I love Set. Much faster than .filter
          companiesSet.add(this.AdminSeeAgentsMain[x].cm)

          if (this.AdminSeeAgentsMain[x].td.toString().slice(0, 10) === this.TodayDate.toString().slice(0, 10)) {
            this.AdminSeeAgents.push(this.AdminSeeAgentsMain[x])
            this.Total += this.AdminSeeAgentsMain[x].sum1

          }

        }

        this.shouldShowCompanies = [...companiesSet].length

      }
    )
  }

}
