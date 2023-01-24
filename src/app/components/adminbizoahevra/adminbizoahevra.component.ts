import { Component, OnInit, OnDestroy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { decompress } from 'lz-string';
import { BehaviorSubject, Subject, takeUntil } from 'rxjs';

@Component({
  selector: 'app-adminbizoahevra',
  templateUrl: './adminbizoahevra.component.html',
  styleUrls: ['./adminbizoahevra.component.css']
})
export class AdminbizoahevraComponent implements OnInit, OnDestroy {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) { }

  public form: FormGroup
  public AllClientsSearch
  public AgentsSalesAll
  public AgentsSalesAllSecond
  public AgentsSalesAllThird
  public AgentsSalesAllFourth
  public AgentsSalesAllFifth = []

  public HasMultipleCompanys
  public ShowCompanys

  public First = true
  public Second = false
  public Third = false
  public Fourth = false
  public Fifth = false

  year = (new Date()).getFullYear()

  agentResponseWithGoals = []

  agentsToGet = []

  agentsFromV_Users

  destroy$ = new Subject<void>()

  agentsSalesAllTotal$  = new BehaviorSubject<number>(0)
  agentsSalesAllAverage$ = new BehaviorSubject<number>(0)

  agentsSalesAllSecondTotal$  = new BehaviorSubject<number>(0)
  agentsSalesAllSecondAverage$ = new BehaviorSubject<number>(0)

  agentsSalesAllThirdTotal$  = new BehaviorSubject<number>(0)
  agentsSalesAllThirdAverage$ = new BehaviorSubject<number>(0)

  agentsSalesAllFourthTotal$  = new BehaviorSubject<number>(0)
  agentsSalesAllFourthAverage$ = new BehaviorSubject<number>(0)

  agentsSalesAllFifthTotal$  = new BehaviorSubject<number>(0)
  agentsSalesAllFifthAverage$ = new BehaviorSubject<number>(0)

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

    this.form = this._fb.group({
      ClientSearch: ["", Validators.required],
      Company: ["", Validators.required],

    }
    )


    if (this._ss.openDohotThirdOnAgent) {
      const { ag, agn } = this._ss.openDohotThirdOnAgent
      this.First = false
      this.ThirdPageAdminAgentsSales(ag, 1, agn)
      return
    }

    if (this._ss.openDohotFourthOnAgent) {
      const { ag, agn, month } = this._ss.openDohotFourthOnAgent
      this.First = false
      this.selectedAgent = agn
      this.FourthPageAdminAgentsSales(+month + 1, new Date().getFullYear(), ag, 1)
      return
    }



    if (this._ss.CustomerInformation.Submanagers == '1') {

      if (!this._ss.agentsOfSubmanager.length) {

        this._ss.getAdminAgents().subscribe({
          next: res => {

            if (typeof res == 'string') {
              alert('חלה תקלה בהבאת סוכנים עבור מנהל זה. נסו שנית')
              return
            }

            this.agentsToGet = res.recordset.map(obj => obj.Agent)
            this.agentsToGet.push(this._ss.AgentIdConnected)

            this.getFirstPage()



          },
          error: (err) => {
            alert("שגיאת שרת")
          },
        })

      } else {
        this.agentsToGet = this._ss.agentsOfSubmanager
        this.getFirstPage()

      }

    } else {

      this.getFirstPage()

    }



  }

  ngOnDestroy(): void {
    this._ss.openDohotThirdOnAgent = this._ss.openDohotFourthOnAgent = undefined

    this.destroy$.next()
    this.destroy$.complete()
  }

  //==============================================================================================================================================>

  refreshSubjects(mode: 'agentsSalesAll' | 'agentsSalesAllSecond' | 'agentsSalesAllThird' | 'agentsSalesAllFourth' | 'agentsSalesAllFifth') {



      let t = this._ss.CustomerInformation.CustChange3 == '1'



      if (mode === 'agentsSalesAll') {

        this.agentsSalesAllTotal$.next(this.AgentsSalesAll.reduce((p, c) => p + (c.tot ?? c.Tot), 0))
        this.agentsSalesAllAverage$.next(this.AgentsSalesAll.reduce((p, c) => p + (c.tot ?? c.Tot), 0) / this.AgentsSalesAll.length)
        return
      }

      if (mode === 'agentsSalesAllSecond') {
        this.agentsSalesAllSecondTotal$.next(this.AgentsSalesAllSecond.reduce((p, c) => p + (c.total ?? c.Tot ?? c.tot), 0))
        this.agentsSalesAllSecondAverage$.next((this.AgentsSalesAllSecond.reduce((p, c) => p + (c.total ?? c.Tot ?? c.tot), 0)) / (this.AgentsSalesAllSecond.length || 1))
        return
      }

      if (mode === 'agentsSalesAllThird') {
        this.agentsSalesAllThirdTotal$.next(this.AgentsSalesAllThird.reduce((p, c) => p + (c.tot ?? c.Tot), 0))
        this.agentsSalesAllThirdAverage$.next(this.AgentsSalesAllThird.reduce((p, c) => p + (c.tot ?? c.Tot), 0) / (this.AgentsSalesAllThird.length ? new Date().getMonth() + 1 : 1))
        return
      }

      if (mode === 'agentsSalesAllFourth') {
        this.agentsSalesAllFourthTotal$.next(this.AgentsSalesAllFourth.reduce((p, c) => p + (c.tot ?? c.Tot), 0))
        this.agentsSalesAllFourthAverage$.next(this.AgentsSalesAllFourth.reduce((p, c) => p + (c.tot ?? c.Tot), 0) / (this.AgentsSalesAllFourth.length || 1))
        return
      }

      if (mode === 'agentsSalesAllFifth') {
        this.agentsSalesAllFifthTotal$.next(this.AgentsSalesAllFifth.reduce((p, c) => p + c.tsum , 0))
        this.agentsSalesAllFifthAverage$.next(this.AgentsSalesAllFifth.reduce((p, c) => p + c.tsum , 0) / (this.AgentsSalesAllFifth.length || 1))
        return
      }


  }

  public BackToAdmin() {

    if (this.First === true) {
      // this.router.navigate(['admin'])
      history.back()
    }

    if (this.Second === true) {
      this.First = true
      this.Second = false

      this.refreshSubjects('agentsSalesAll')

    }

    if (this.Third === true) {
      if (this._ss.openDohotThirdOnAgent) {
        history.back()
      }
      this.Second = true
      this.Third = false


      this.refreshSubjects('agentsSalesAllSecond')

    }

    if (this.Fourth === true) {
      if (this._ss.openDohotFourthOnAgent) {
        history.back()
      }
      this.Third = true
      this.Fourth = false
      this.DayArray = []

      this.refreshSubjects('agentsSalesAllThird')

    }

    if (this.Fifth === true) {
      this.Fourth = true
      this.Fifth = false

      // this.refreshSubjects('agentsSalesAllFourth')

    }

  }

  getFirstPage() {
    this._ss.GetAllAgents().subscribe(res => {
      if (typeof res == 'string') {
        console.log("Couldn't get agents");
        return
      }

      this.agentsFromV_Users = res.recordset
    })

    if (this._ss.CustomerInformation.CustChange3 == '1') {

      this._ss.getGoals(this.agentsToGet).subscribe({
        next: (res: any) => {

          console.log(res.recordset)

          this.AgentsSalesAllSecond = res.recordset.reduce((prev, curr) => {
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

          this.AgentsSalesAllSecond = this.AgentsSalesAllSecond.map(gl => {
            if (gl.total && gl.currentYearGoal) {
              gl.advancementPercentage = (gl.total / gl.currentYearGoal) * 100
            }
            if (gl.total && gl.lastYearTotal) {
              gl.growthPercentage = (gl.total / gl.lastYearTotal) * 100
            }
            return gl
          })

          this.AgentsSalesAll = res.recordset.reduce((prev, curr) => {

            if (prev.length) {
              prev[0].tot += curr.Tot;
              prev[0].ltot += curr.Ltot;
              // += false -> 0
              prev[0].currentYearGoal += this.year == curr.Year && curr.Yaad2 || curr.Yaad || 0;
            } else {
              prev.push({
                tot: curr.Tot || 0,
                ltot: curr.Ltot || 0,
                currentYearGoal: curr.Yaad2 || curr.Yaad || 0,
                cm: 1
              })
            }

            return prev

          }, [])

          this.agentResponseWithGoals = res.recordset

          this.AgentsSalesAll = this.AgentsSalesAll.map(obj => ({
            ...obj,
            ahuz: (obj.tot / obj.ltot) * 100,
            advancementPercentage: (obj.tot / obj.currentYearGoal) * 100
          }))

          setTimeout(() => {
            this.refreshSubjects('agentsSalesAll')
          }, 0);


        }, error: err => {
          alert('שגיאת תקשורת, אנא נסה שנית מאוחר יותר.')
        }
      })


    } else {


      this._ss.AdminAgentsSales(this.agentsToGet).subscribe({
        next: res => {

          this.AgentsSalesAll = res
          this.AgentsSalesAll = this.AgentsSalesAll.recordset

          if (this.HasMultipleCompanys === "2") {

            for (let x = 0; x < this.AgentsSalesAll.length; x++) {
              for (let y = 0; y < this.ShowCompanys.length; y++) {
                if (this.AgentsSalesAll[x].cm === this.ShowCompanys[y].Company) {
                  this.AgentsSalesAll[x].CompanyName = this.ShowCompanys[y].CompanyName
                }
              }

            }

          }


            this.refreshSubjects('agentsSalesAll')


        }, error: err => {
          alert("ישנה תקלה בשרת")
        }
      }
      )
    }
  }



  //==============================================================================================================================================>
  public SecondPageAdminAgentsSales(company) {

    this.First = false
    this.Second = true




    if (this._ss.CustomerInformation.CustChange3 !== '1') {


      this._ss.AdminAgentsSalesSecond(company, this.agentsToGet).subscribe(
        res => {

          this.AgentsSalesAllSecond = res
          this.AgentsSalesAllSecond = this.AgentsSalesAllSecond.recordset

          this.AgentsSalesAllSecond.sort((a,b)=> (a.AgentCode ?? a.ag) - (b.AgentCode ?? b.ag))

          this._ss.GetAllAgents().subscribe({
            next: res => {
              if (typeof res == 'string') {
                console.log("Couldn't get agents");
                return
              }

              this.agentsFromV_Users = res.recordset

              // This is broken on localhost 30000. Names shouldn't appear! Don't bother Fixing!!

              const usersHash = this.agentsFromV_Users.reduce((prev, curr) => {
                prev[curr.AgentID] = {Admin:curr.Admin,UserName:curr.UserName}
                return prev
              }, {})

              if (this.agentsFromV_Users && this.agentsFromV_Users.length) {
                this.AgentsSalesAllSecond = this.AgentsSalesAllSecond.map(agent => (
                  {
                    ...agent,
                    ...usersHash[agent.ag],
                    agn: usersHash[agent.ag]?.UserName
                  }))
                console.log(this.AgentsSalesAllSecond);
              }

              this.AgentsSalesAllSecond = this.AgentsSalesAllSecond.filter(ag => ag.Admin !== 'b2b')

              // this.AgentsSalesAllSecond.sort((a,b)=> (a.AgentCode ?? a.ag) - (b.AgentCode ?? b.ag))

              console.log(this.AgentsSalesAllSecond);

            this.refreshSubjects('agentsSalesAllSecond')


          }, error: err => {
            console.log("Couldn't get agents");
            this.refreshSubjects('agentsSalesAllSecond')
            }
          })


        }, err => {
          alert("ישנה תקלה בשרת")
        }
      )
    } else {
    this.refreshSubjects('agentsSalesAllSecond')

    }
  }

  //==============================================================================================================================================>

  public sortcm() {

    this.AgentsSalesAllSecond.sort(function (a, b) {
      return b.cm - a.cm;
    });

  }

  public sortag() {

    this.AgentsSalesAllSecond.sort(function (a, b) {
      return b.ag - a.ag;
    });

  }

  public sorttot() {

    this.AgentsSalesAllSecond.sort(function (a, b) {
      return b.tot - a.tot;
    });
  }

  public sortltot() {

    this.AgentsSalesAllSecond.sort(function (a, b) {
      return b.ltot - a.ltot;
    });

  }

  public sortahuz() {

    this.AgentsSalesAllSecond.sort(function (a, b) {
      return b.ahuz - a.ahuz;
    });

  }

  //==============================================================================================================================================>

  selectedAgent = null;
  agentName = '';

  public ThirdPageAdminAgentsSales(ag, company, name = "") {
    this.AgentsSalesAllThird = []
    this.Second = false
    this.Third = true
    this.selectedAgent = ag
    this.agentName = name


    if (this._ss.CustomerInformation.CustChange3 != '1') {

      this._ss.AdminAgentsSalesThird(ag, company).subscribe(
        res => {

          this.AgentsSalesAllThird = res
          this.AgentsSalesAllThird = this.AgentsSalesAllThird.recordset

          this.refreshSubjects('agentsSalesAllThird')

        }, err => {
          alert("ישנה תקלה בשרת")
        }
      )
    } else {

      this._ss.getBizoimOfAgent(ag).subscribe({
        next: (res: any) => {
          this.AgentsSalesAllThird = res.recordset
          this.refreshSubjects('agentsSalesAllThird')
        }, error: err => {

        }
      })

    }


  }

  public sortcm2() {

    this.AgentsSalesAllThird.sort(function (a, b) {
      return b.cm - a.cm;
    });

  }

  public sortag2() {

    this.AgentsSalesAllThird.sort(function (a, b) {
      return b.ag - a.ag;
    });

  }

  public sorttot2() {

    this.AgentsSalesAllThird.sort(function (a, b) {
      return b.tot - a.tot;
    });
  }

  public sortltot2() {

    this.AgentsSalesAllThird.sort(function (a, b) {
      return b.ltot - a.ltot;
    });

  }

  public sortahuz2() {

    this.AgentsSalesAllThird.sort(function (a, b) {
      return b.ahuz - a.ahuz;
    });

  }

  public sortmm2() {

    this.AgentsSalesAllThird.sort(function (a, b) {
      return b.mm - a.mm;
    });

  }

  //==============================================================================================================================================>

  loading = false

  public DayArray = []
  public FourthPageAdminAgentsSales(mm, YY, ag, cm) {
    this.AgentsSalesAllFourth = []
    this.DayArray = [{ ag: ag }, { mm: mm }, { YY: YY }, { cm: cm }]

    console.log(this.DayArray);

    this.Third = false
    this.Fourth = true

    this.loading = true

    this._ss.AdminAgentsSalesFourth(mm, YY, ag, cm).subscribe(
      res => {

        this.AgentsSalesAllFourth = res
        this.AgentsSalesAllFourth = this.AgentsSalesAllFourth.recordset
        for (let x = 0; x < this.AgentsSalesAllFourth.length; x++) {
          this.AgentsSalesAllFourth[x].Client_Name = this.AgentsSalesAllFourth[x].cn
          this.AgentsSalesAllFourth[x].ClientId = this.AgentsSalesAllFourth[x].Cl
        }
        this.AllClientsSearch = this.AgentsSalesAllFourth

        this.refreshSubjects('agentsSalesAllFourth')

        this.loading = false

      }, err => {
        alert("ישנה תקלה בשרת")
      }
    )


  }


  public totparam = false
  public ltotparam = false
  public ahuztparam = false

  public sortcm3() {

    this.AgentsSalesAllFourth.sort(function (a, b) {
      return b.cm - a.cm;
    });

  }

  public sortag3() {

    this.AgentsSalesAllFourth.sort(function (a, b) {
      return b.ag - a.ag;
    });

  }

  public sorttot3() {

    if (this.totparam === false) {

      this.AgentsSalesAllFourth.sort(function (a, b) {
        return b.tot - a.tot;
      });

      this.totparam = true

    } else {
      this.AgentsSalesAllFourth.sort(function (a, b) {
        return a.tot - b.tot;
      });

      this.totparam = false
    }



  }

  public sortltot3() {

    if (this.ltotparam === false) {

      this.AgentsSalesAllFourth.sort(function (a, b) {
        return b.ltot - a.ltot;
      });

      this.ltotparam = true

    } else {

      this.AgentsSalesAllFourth.sort(function (a, b) {
        return a.ltot - b.ltot;
      });

      this.ltotparam = false

    }

  }

  public sortahuz3() {

    if (this.ahuztparam === false) {

      this.AgentsSalesAllFourth.sort(function (a, b) {
        return b.ahuz - a.ahuz;
      });

      this.ahuztparam = true

    } else {

      this.AgentsSalesAllFourth.sort(function (a, b) {
        return a.ahuz - b.ahuz;
      });

      this.ahuztparam = false

    }



  }

  public sortmm3() {

    this.AgentsSalesAllFourth.sort(function (a, b) {
      return b.mm - a.mm;
    });

  }

  Loading = false
  clientName = ''


  public MoveToDohotBizoimLekohotEach(ClientId, Company,name) {
    this.clientName = name

    console.log(this.DayArray);


    const Month = this.DayArray.find(d=>d.mm).mm.toString().padStart(2, '0')
    const Year = this.DayArray.find(d=>d.YY).YY

    this.Loading = true
    this.Fourth = false
    this.Fifth = true
    this._ss.EachClientDohot(ClientId, Company, Month, Year).subscribe({next:
      (res:any) => {

        // this.BizoimEach = res
        this.AgentsSalesAllFifth = res.recordset

        this.refreshSubjects('agentsSalesAllFifth')

        this.Loading = false

      },
    error: err => {
      alert("ישנה תקלה בשרת")
      this.Fifth = false
      this.Fourth = true
      this.Loading = false
    }}
    )
  }

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  public SearchClear() {

    this.AgentsSalesAllFourth = []

    for (let x = 0; x < this.AllClientsSearch.length; x++) {

      if (this.AgentsSalesAllFourth.length < 300) {

        this.AgentsSalesAllFourth.push(this.AllClientsSearch[x])

      }



    }

    this.refreshSubjects('agentsSalesAllFourth')


    this.form.reset()

  }
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

  public SearchClient() {

    const pattern = new RegExp(this.form.controls['ClientSearch'].value.replace(/[\/*\+\-\?,]/g, ''), 'i')

    this.AgentsSalesAllFourth = this.AllClientsSearch.filter(client => client.Client_Name.toString().match(pattern)?.length)

    this.refreshSubjects('agentsSalesAllFourth')



  }

}
