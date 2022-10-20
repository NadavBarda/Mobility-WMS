import { Component, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { decompress } from 'lz-string';
import bb, { Chart, pie } from "billboard.js";
import { catchError, forkJoin, map, of } from 'rxjs';

@Component({
  selector: 'app-graph',
  templateUrl: './graph.component.html',
  styleUrls: ['./graph.component.css']
})
export class GraphComponent implements OnInit {
  // graphType = 'type-1';
  // burgerMenu = false;
  // burgerMenuNoScroll = false;
  // headerAbsolute = false;
  // showLogoutPopup = false;

  public AdminSeeAgents
  public AgentPerDate
  public AgentPerDateOne
  public AdminSeeAgentsMain
  public form: FormGroup
  public TodayDate = new Date()

  public Total = 0


  shouldShowCompanies: number = 0

  agentsToGet = []

  loadedGraph = false

  chart: Chart
  chartMonthly: Chart
  chartYearly: Chart

  yearTotal = 0

  windowDimensions = {
    width: innerWidth,
    height: innerHeight,
  }

  agentsToSuffocateServerWithQueries = new Set<string>()

  monthsResData = []

  currentlyDisplayedMonthAllAgents = []

  selectedMonth = '' + this.TodayDate.getMonth()

  dailyForm = new FormGroup({
    date: new FormControl(new Date())
  })

  monthForm = new FormGroup(
    {
      month: new FormControl(this.selectedMonth)
    }
  )

  history = history

  monthArr = new Array(12).fill('').map((v, i) => i)
  monthTotal = 0


  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder) { }

  ngOnInit(): void {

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

    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {

      this.form = this._fb.group({
        Date: ["", Validators.required],
      })

      this._ss.UserNameConnected = localStorage.getItem('UserName')
      this._ss.AgentIdConnected = localStorage.getItem('AgentId')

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

              this.getAgentList()


            },
            error: (err) => {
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

  getAgentList() {
    this._ss.GetAgentsList(this.agentsToGet).subscribe(
      async (res: any) => {

        const thisComponent = this

        this.AdminSeeAgents = []
        this.AdminSeeAgentsMain = res.recordset

        const data: { columns: any[], type: "pie", onclick?: (d: any, i: any) => void } = {
          columns: [],
          type: pie(),
        }

        const companiesSet: Set<number> = new Set()
        // const todayAgentsSet:Set<string> = new Set()


        for (let x = 0; x < this.AdminSeeAgentsMain.length; x++) {

          // Boy do I love Set. Much faster than .filter
          companiesSet.add(this.AdminSeeAgentsMain[x].cm)
          this.agentsToSuffocateServerWithQueries.add(this.AdminSeeAgentsMain[x].ag)

          if (this.AdminSeeAgentsMain[x].td.slice(0, 10) === this.TodayDate.toISOString().slice(0, 10)) {

            this.AdminSeeAgents.push(this.AdminSeeAgentsMain[x])
            this.Total += this.AdminSeeAgentsMain[x].sum1
            data.columns.push([this.AdminSeeAgentsMain[x].agn, this.AdminSeeAgentsMain[x].sum1])

          }

        }

        this.shouldShowCompanies = [...companiesSet].length


        const agentsArr = [...this.agentsToSuffocateServerWithQueries]

        const agentsArr$ = agentsArr.map(ag => this._ss.AdminAgentsSalesThird(ag, 1).pipe(catchError(err => of([]))))

        forkJoin(agentsArr$).subscribe({
          next: res => {
            this.monthsResData = res.map((obj: { recordset: string[] }) => obj.recordset).filter(v => v)
            console.log({ resData: this.monthsResData });
            this.initiateCharts(data)
          }
        })

        /*
        const MAX_PARALLEL_QUERIES = 3;
          let allResults = [];
          let observables = [] // fill with observables
          from(observables)
            .pipe(mergeMap(observable => observable, MAX_PARALLEL_QUERIES))
            .subscribe(
                partialResults => {
                    allResults = allResults.concat(partialResults);
                },
                err => {
                    // handle error
                },
                () => {
                    // get here when all obserable has returned
                    allResults.forEach(result=> {
                        // do what you want
                    });
                }
            );
        */

        // for (const i in agentsArr) {
        //   this._ss.AdminAgentsSalesThird(agentsArr[i],1).subscribe({next:(res:any)=>{
        //     this.monthsResData.push(res.recordset)
        //     if (+i == agentsArr.length -1){
        //       console.log({resData:this.monthsResData});
        //       this.initiateCharts(data, {agents:agentsArr,resData:this.monthsResData})
        //     }
        //   }})
        // }



      }
    )
  }

  initiateCharts(firstChartData) {
    // const { height, width } = this.windowDimensions

    console.log({ firstChartData });

    const thisComponent = this

    const secondChartData = {
      columns: [],
      type: pie(),
      //   onclick : function (d, i) {
      //     console.log("onclick", d, i);
      //     thisComponent._ss.shouldGetToAgentBizoa = thisComponent.monthsResData[d.index][0].ag
      //     console.log({agent:thisComponent._ss.shouldGetToAgentBizoa,this:this})
      // thisComponent.router.navigate(['adminbizoahevra'])

      //   },
    }

    const thirdCharData = {
      columns: [],
      type: pie(),
    }

    for (const i in this.monthsResData) {
      // console.log(secondChartInfo);
      if (this.monthsResData?.[i]?.[0]?.tot) {

        this.monthTotal += this.monthsResData[i][0].tot

        const agentName = this.AdminSeeAgentsMain.find(resdata => resdata.ag == this.monthsResData[i][0].ag).agn

        secondChartData.columns.push(
          [agentName, this.monthsResData[i][this.selectedMonth].tot]
        )

        thirdCharData.columns.push(
          [agentName, this.monthsResData[i].reduce((p, c) => +p + +c.tot, 0)])

        this.yearTotal += this.monthsResData[i].reduce((p, c) => p + c.tot, 0)
      }

    }

    this.loadedGraph = true

    const basicCurrencySetup = {
      tooltip: {
        format: {
          value: function (value, ratio, id) {
            return + Intl.NumberFormat('he-IL', { minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(ratio * 100) + "%" + " | " + Intl.NumberFormat('he-IL', { style: 'currency', currency: 'ILS', minimumFractionDigits: 0, maximumFractionDigits: 2 }).format(value)
          }
        }
      },
      legend: {
        item: {
          tile: {
            type: "circle" as const,
            r: 7
          }
        }
      },
    }


    setTimeout(() => {


      this.chart = bb.generate({
        title: {
          text: "מכירות יומי"
        },
        data: firstChartData,
        ...basicCurrencySetup,
        bindto: "#pieChart",
        pie:{label:{show:false}}
      });


      this.chartMonthly = bb.generate({
        title: {
          text: "מכירות חודשי"
        },
        data: secondChartData,
        ...basicCurrencySetup,
        bindto: "#pieChart2",

      });




      this.chartYearly = bb.generate({
        title: {
          text: "מכירות שנתי - " + this.TodayDate.getFullYear()
        },
        data: thirdCharData,
        ...basicCurrencySetup,
        onclick:()=>this.router.navigate(['adminbizoahevra']),
        bindto: "#pieChart3",

      });


      // this.chart.resize({
      // height: 400,
      // width: 400,
      // })

      setTimeout(() => {
        const svgs = [...(document.querySelectorAll('svg') as unknown as HTMLElement[])]

        for (const svg of svgs) {
          svg.style.overflow = 'initial'
        }

      }, 100);

    }, 100);

  }

  handleDayChange(e: Event) {

    if (e.target instanceof HTMLInputElement) {
      const columns = []
      this.Total = 0
      for (let x = 0; x < this.AdminSeeAgentsMain.length; x++) {

        if (this.AdminSeeAgentsMain[x].td.slice(0, 10) === e.target.value) {

          this.AdminSeeAgents.push(this.AdminSeeAgentsMain[x])
          this.Total += this.AdminSeeAgentsMain[x].sum1
          columns.push([this.AdminSeeAgentsMain[x].agn, this.AdminSeeAgentsMain[x].sum1])

        }

      }

      this.chart.load({ columns, unload: true })

      setTimeout(() => {
        const svgs = [...(document.querySelectorAll('svg') as unknown as HTMLElement[])]

        for (const svg of svgs) {
          svg.style.overflow = 'initial'
        }

      }, 100);

    }

  }


  handleMonthChange(e: Event) {
    const columns = []

    this.monthTotal = 0

    if (e.target instanceof HTMLSelectElement) {
      console.log(e.target.value);
      for (const i in this.monthsResData) {

        this.selectedMonth = e.target.value

        if (this.monthsResData[i]?.[e.target.value]?.tot) {

          this.monthTotal += this.monthsResData[i][e.target.value].tot

          columns.push(
            [this.AdminSeeAgentsMain.find(resdata => resdata.ag == this.monthsResData[i][(e.target as HTMLSelectElement).value].ag).agn, this.monthsResData[i][e.target.value].tot]
          )
        }
      }

      this.chartMonthly.load({ columns, unload: true })

      setTimeout(() => {
        const svgs = [...(document.querySelectorAll('svg') as unknown as HTMLElement[])]

        for (const svg of svgs) {
          svg.style.overflow = 'initial'
        }

      }, 100);

    }
  }

  // public BackToDohot() {
  //   this.router.navigate(['dohot'])
  // }

  // selectChange(event): void {
  //   this.graphType = event.target.value;
  // }

  // showHideMenu(value: boolean): void {
  //   this.burgerMenu = value;

  //   if (value) {
  //     this.headerAbsolute = value;
  //     this.burgerMenuNoScroll = value;
  //   } else {
  //     setTimeout(() => {
  //       this.headerAbsolute = value;
  //       this.burgerMenuNoScroll = value;
  //     }, 1000);
  //   }
  // }

  // showHideLogoutPopup(value: boolean): void {
  //   this.showLogoutPopup = value;
  // }
}
