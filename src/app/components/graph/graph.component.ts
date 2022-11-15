import { Component, OnDestroy, OnInit } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators, FormControl } from '@angular/forms';
import { decompress } from 'lz-string';
import bb, { Chart, pie } from "billboard.js";
import { catchError, from, mergeMap, of, Subject, takeUntil } from 'rxjs';
import { Users } from 'src/app/Interfaces/users';

@Component({
  selector: 'app-graph',
  templateUrl: './graph.component.html',
  styleUrls: ['./graph.component.css']
})
export class GraphComponent implements OnInit,OnDestroy {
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

  agentsFromV_Users:any[]

  destroy$ = new Subject<void>()

  timeoutID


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

  ngOnDestroy(): void {
    this.destroy$.next()
    this.destroy$.complete()

    if (this.timeoutID != null){
      clearTimeout(this.timeoutID)
    }

    const charts = document.querySelectorAll('.bb')

    charts.forEach(el=>{

      if (el){
        el.remove()
      }
    })  
  }

  async getAgentList() {
    this._ss.GetAgentsList(this.agentsToGet).pipe(takeUntil(this.destroy$)).subscribe(
      async (res: any) => {

        const thisComponent = this

        this.AdminSeeAgents = []
        this.AdminSeeAgentsMain = res.recordset

        const data = this.returnChartOptionsTemplate()

        const companiesSet: Set<number> = new Set()
        // const todayAgentsSet:Set<string> = new Set()


        for (let x = 0; x < this.AdminSeeAgentsMain.length; x++) {

          // Boy do I love Set. Much faster than .filter
          companiesSet.add(this.AdminSeeAgentsMain[x].cm)
          // this.agentsToSuffocateServerWithQueries.add(this.AdminSeeAgentsMain[x].ag)

          if (this.AdminSeeAgentsMain[x].td.slice(0, 10) === this.TodayDate.toISOString().slice(0, 10)) {

            this.AdminSeeAgents.push(this.AdminSeeAgentsMain[x])
            this.Total += this.AdminSeeAgentsMain[x].sum1
            data.columns.push([this.AdminSeeAgentsMain[x].agn, this.AdminSeeAgentsMain[x].sum1])

          }

        }

        this.shouldShowCompanies = [...companiesSet].length


        this.agentsFromV_Users = []

         try {

          this.agentsFromV_Users = await this.getAgentsList()
         } catch (error) {

         }
        // const agentsArr = [...this.agentsToSuffocateServerWithQueries]


        const agentsArr$ = this.agentsFromV_Users.map(ag => this._ss.AdminAgentsSalesThird(ag.AgentID, 1).pipe(catchError(err => of([]))))

        // forkJoin(agentsArr$).subscribe({
        //   next: res => {
        //     this.monthsResData = res.map((obj: { recordset: string[] }) => obj.recordset).filter(v => v)
        //     console.log({ resData: this.monthsResData });
        //     this.initiateCharts(data)
        //   }
        // })

        // const arr = new Array(10).fill(timer(5000))

        // arr.unshift(throwError(() => { throw "Error" })
        // .pipe(catchError(err=>of([])))
        // )

        const MAX_PARALLEL_QUERIES = 1;
        const observables = agentsArr$
        from(observables)
          .pipe(mergeMap(observable => observable, MAX_PARALLEL_QUERIES),takeUntil(this.destroy$))
          .subscribe({

            next: partialResults => {
              this.monthsResData = this.monthsResData.concat(partialResults);
            },
            complete: () => {

              this.monthsResData = this.monthsResData.map((obj: { recordset: string[] }) => obj.recordset).filter(v => v)
              console.log({ resData: this.monthsResData });
              this.initiateCharts(data)

            }
          }
          );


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

  async getAgentsList(){
    return await new Promise<Users[]>((resolve,rej)=>{

      this._ss.GetAllAgents().pipe(takeUntil(this.destroy$)).subscribe({next:res=>{
        if (typeof res === 'object' && res.recordset){
          return resolve(res.recordset)
        }

        rej()

      },error:err=>{
        console.log({err});
        rej()
      }})
    })
  }
  async getYearlyStats(){
    return await new Promise<any[]>((resolve,rej)=>{

      this._ss.AdminAgentsSalesSecond(1).pipe(takeUntil(this.destroy$)).subscribe({next:(res:any)=>{
        if (typeof res === 'object' && res.recordset){
          return resolve(res.recordset)
        }

        rej()

      },error:err=>{

        rej()
      }})
    })
  }

  returnChartOptionsTemplate() {
    // bb.generate({
    //   legend:{
    //     contents:{
    //       template(title, color, data) {
    //         console.log({title, color, data});
    //         return "<span style='color:#000;padding:5px;background-color:{=COLOR}'>{=TITLE}</span>"
    //       },
    //     }
    //   }
    // })
    return {
      columns: [],
      type: pie(),
    }
  }

  columnsForLegend: { [something: string]: string[] } = {}

  async initiateCharts(firstChartData) {
    // const { height, width } = this.windowDimensions

    console.log({ firstChartData, agents: this.AdminSeeAgents });

    const thisComponent = this

    const secondChartData = this.returnChartOptionsTemplate()

    const thirdCharData = this.returnChartOptionsTemplate()

    for (const i in this.monthsResData) {

      // console.log(secondChartInfo);

      // const agentName = this.AdminSeeAgentsMain.find(resdata => resdata.ag == this.monthsResData[i]?.[0]?.ag)?.agn

      const agent = this.AdminSeeAgentsMain.find(resdata => this.monthsResData[i].length && resdata.ag == this.monthsResData[i]?.[0]?.ag)

      let agentName = 'ללא שם'

      if (agent){

         agentName = (agent?.ag || "") + ' - ' + (agent?.agn || "")
      }



      if (agent && this.monthsResData?.[i]?.[0]?.tot) {

        this.monthTotal += this.monthsResData[i][this.selectedMonth].tot


        secondChartData.columns.push(
          [agentName, this.monthsResData[i][this.selectedMonth].tot]
        )
        }

    }


    let yearly = []

    try {

     yearly = await this.getYearlyStats()
    } catch (error) {
      console.log({error});
    }

    for (const agent of yearly) {
      const agentUser = this.agentsFromV_Users.find(vuser=>agent.ag === vuser.AgentID)
      thirdCharData.columns.push(
        [agentUser.AgentID + ' - ' + agentUser.UserName, agent.tot])

        this.yearTotal += agent.tot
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

    this.columnsForLegend['first'] = firstChartData.columns
    this.columnsForLegend['second'] = secondChartData.columns
    this.columnsForLegend['third'] = thirdCharData.columns

    firstChartData.columns.sort((a, b) => b[1] - a[1])
    secondChartData.columns.sort((a, b) => b[1] - a[1])
    thirdCharData.columns.sort((a, b) => b[1] - a[1])

    this.timeoutID = setTimeout(() => {


      this.chart = bb.generate({
        title: {
          text: "מכירות יומי"
        },
        data: {...firstChartData,
          onclick: (d, element) => {

            this.router.navigate(['adminbizoaazmanot'])

          },},
        ...basicCurrencySetup,
        bindto: "#pieChart",
      });


      this.chartMonthly = bb.generate({
        title: {
          text: "מכירות חודשי"
        },
        data: {
          ...secondChartData,
          onclick: (d, element) => {
            const nameArr = d.name.split(' ')
            this._ss.openDohotFourthOnAgent = this.AdminSeeAgentsMain.find(see => see.ag == nameArr[0])
            this._ss.openDohotFourthOnAgent.month = this.selectedMonth
            console.log(this._ss.openDohotFourthOnAgent);
            this.router.navigate(['adminbizoahevra'])

          },
        },
        ...basicCurrencySetup,
        bindto: "#pieChart2",

      });




      this.chartYearly = bb.generate({
        title: {
          text: "מכירות שנתי - " + this.TodayDate.getFullYear()
        },
        data: {
          ...thirdCharData,
          onclick: (d, element) => {
            const nameArr = d.name.split(' ')
            this._ss.openDohotThirdOnAgent = this.AdminSeeAgentsMain.find(see => see.ag == nameArr[0])
            console.log({openDohot:this._ss.openDohotThirdOnAgent,nameArr});
            this.router.navigate(['adminbizoahevra'])

          },
        },
        ...basicCurrencySetup,
        // onclick: e => {

        //   console.log({e});
        //   this.router.navigate(['adminbizoahevra'])

        // },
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

      this.columnsForLegend['first'] = columns


      columns.sort((a, b) => b[1] - a[1])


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


      this.columnsForLegend['second'] = columns


      columns.sort((a, b) => b[1] - a[1])

      this.chartMonthly.load({ columns, unload: true })

      setTimeout(() => {
        const svgs = [...(document.querySelectorAll('svg') as unknown as HTMLElement[])]

        for (const svg of svgs) {
          svg.style.overflow = 'initial'
        }

      }, 100);

    }

    // document.querySelector('.expand-icon').classList.remove('expanded')
    // console.log('removed');

  }

  isRotated = false

  rotate(e: Event, bool: boolean) {

    let method = ''

    if (bool) {
      e.stopPropagation()
    }

    method = bool ? 'add' : 'remove';

    // if (e.target instanceof HTMLSelectElement){
    //   e.target
    // }


    document.querySelector('.expand-icon').classList[method]('expanded')

    this.isRotated = bool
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
