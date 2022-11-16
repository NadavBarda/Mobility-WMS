import { Component, OnInit, Inject, OnDestroy } from '@angular/core';
import { StoreService } from 'src/app/services/store.service';
import { Router } from "@angular/router"
import { FormGroup, FormBuilder, Validators } from '@angular/forms';
import { DOCUMENT } from '@angular/common';
import { decompress } from 'lz-string';
import { Users } from 'src/app/Interfaces/users';
import { Subject, takeUntil, catchError, of, from, mergeMap } from 'rxjs'

@Component({
  selector: 'app-bizoimlekohotyear',
  templateUrl: './bizoimlekohotyear.component.html',
  styleUrls: ['./bizoimlekohotyear.component.css']
})
export class BizoimlekohotyearComponent implements OnInit, OnDestroy {

  constructor(public _ss: StoreService, public router: Router, public _fb: FormBuilder, @Inject(DOCUMENT) private document: Document) { }

  toogleInput = false;
  showFilterPopup = false;
  searchActive = false;

  public form: FormGroup
  public AllProducts
  public AllProductsSearch
  public Bizoim = []
  public BizoimSwitch
  public BizoimSwitchMain
  public DateToday = new Date()

  public toogleInputNew = false

  public AllClientsSearch

  public test
  public test2

  public FirstPage = true
  public SecondPage = false
  public ThirdPage = false
  public FourthPage = false

  public LastPage = false

  public BizoimEach = []
  public BizoimEach2 = []

  public ShowCompanys

  public HasMultipleCompanys

  public CompanyChoosen = 1

  public OneTeudaInfo

  public Loading = false

  public LastPage2 = false

  currentClientNameAndID

  admin = localStorage.getItem('Admin')

  isInAdminPage = location.href.includes('admin')

  agentsForAdmin = []

  destroy$ = new Subject<void>()

  bizoimTotal$ = new Subject<number>()
  bizoimAverage$ = new Subject<number>()

  bizoimEachTotal$ = new Subject<number>()
  bizoimEachAverage$ = new Subject<number>()

  bizoimEach2Total$ = new Subject<number>()
  bizoimEach2Average$ = new Subject<number>()

  oneTeudaInfoTotal$ = new Subject<number>()
  oneTeudaInfoAverage$ = new Subject<number>()
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  async ngOnInit() {

    this.bizoimTotal$.pipe(takeUntil(this.destroy$))
    this.bizoimAverage$.pipe(takeUntil(this.destroy$))

    this.bizoimEachTotal$.pipe(takeUntil(this.destroy$))
    this.bizoimEachAverage$.pipe(takeUntil(this.destroy$))

    this.bizoimEach2Total$.pipe(takeUntil(this.destroy$))
    this.bizoimEach2Average$.pipe(takeUntil(this.destroy$))

    this.oneTeudaInfoTotal$.pipe(takeUntil(this.destroy$))
    this.oneTeudaInfoAverage$.pipe(takeUntil(this.destroy$))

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
      Month: ["", Validators.required],
      ClientSearch: ["", Validators.required],
      Company: ["", Validators.required],
    })



    if (localStorage.getItem('UserName') !== null && localStorage.getItem('AgentId') !== null) {

      if (this.admin) this.admin = JSON.parse(this.admin)

      this.Loading = true

      if (this.admin && this.isInAdminPage) {

        await this.handleGetAgents()
        await this.handleGetAdminStats()

      } else {


        this._ss.UserNameConnected = localStorage.getItem('UserName')
        this._ss.AgentIdConnected = localStorage.getItem('AgentId')

        this._ss.GetBizoimLekohotYear().subscribe(
          res => {

            this.AllClientsSearch = res
            this.AllClientsSearch = this.AllClientsSearch.recordset
            this.BizoimSwitch = this.AllClientsSearch

            this.test = this.DateToday.toISOString().toString().slice(5, 7)
            this.test2 = this.DateToday.toISOString().toString().slice(0, 4)

            for (let x = 0; x < this.AllClientsSearch.length; x++) {
              this.AllClientsSearch[x].Yy1 = JSON.stringify(this.AllClientsSearch[x].Yy1)
              this.AllClientsSearch[x].Client_Name = this.AllClientsSearch[x].cn
              this.AllClientsSearch[x].ClientId = this.AllClientsSearch[x].cl

              this.Bizoim.push(this.AllClientsSearch[x])

            }

            this.BizoimSwitch = this.AllClientsSearch

            this.AllClientsSearch = this.Bizoim

            this.Bizoim.sort(function (a, b) {
              return b.ahuz - a.ahuz;
            });

            this.Loading = false

            setTimeout(() => {
              this.refreshSubjects('bizoim')
            }, 0);

            if (this._ss.ParamBitzoimClientCard !== null) {
              console.log(this._ss.ParamBitzoimClientCard);

              let data = this.Bizoim.find(ob => ob.cl === this._ss.ParamBitzoimClientCard);
              if (data !== undefined) {
                console.log(data);

                this.MoveToDohotBizoimLekohotEachYear({ ClientId: data.cl, AgentId: data.ag, Company: data.cm, Year: data.Yy1, Client_Name: data.Client_Name })
                //{ClientId, AgentId, Company, Year,Client_Name}
              }
            }


          }
        )
      }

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
    this._ss.ParamBitzoimClientCard = null


    this.destroy$.next()
    this.destroy$.complete()


  }
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

  async getAgentsList() {
    return await new Promise<Users[]>((resolve, rej) => {

      this._ss.GetAllAgents().pipe(takeUntil(this.destroy$)).subscribe({
        next: res => {
          if (typeof res === 'object' && res.recordset) {
            return resolve(res.recordset)
          }

          rej()

        }, error: err => {
          console.log({ err });
          rej()
        }
      })
    })
  }

  async handleGetAgents() {
    try {
      this.agentsForAdmin = await this.getAgentsList()
    } catch (error) {

    }
  }

  async handleGetAdminStats() {

    const agentsArr$ = this.agentsForAdmin.map(ag => this._ss.GetBizoimLekohotYearCustomAgent(ag.AgentID).pipe(catchError(err => of({}))))

    const MAX_PARALLEL_QUERIES = 1;
    const observables = agentsArr$
    from(observables)
      .pipe(mergeMap(observable => observable, MAX_PARALLEL_QUERIES), takeUntil(this.destroy$))
      .subscribe({

        next: partialResults => {
          this.Bizoim = this.Bizoim.concat(partialResults);
        },
        complete: () => {

          console.log({ result: this.Bizoim });

          this.Bizoim = Object.values(this.Bizoim.reduce((p, c) => {

            for (const client of c.recordset) {
              if (p[client.cl]) {

                p[client.cl].Tot += +client.Tot
                p[client.cl].Ltot += +client.Ltot
                p[client.cl].ahuz = (client.Ltot ? client.Tot / client.Ltot : client.Tot) * 100

              } else {
                p[client.cl] = client
                p[client.cl].Client_Name = client.cn
                p[client.cl].ClientId = client.cl
              }
            }



            return p
          }, {}))

          this.BizoimSwitch = this.AllClientsSearch = [...this.Bizoim]

          this.Bizoim.sort(function (a, b) {
            return b.ahuz - a.ahuz;
          });

          console.log({ bizSorted: this.Bizoim.map(bz => bz.cl).sort() });

          this.Loading = false


          setTimeout(() => {
            this.refreshSubjects('bizoim')
          }, 0);

        }
      }
      );

  }

  async handleGetAdminStatsMonths({ ClientId, Company, Year }) {

    const agentsArr$ = this.agentsForAdmin.map(ag => this._ss.EachClientDohotYear(ClientId, Company, Year, ag.AgentID).pipe(catchError(err => of({}))))

    this.BizoimEach = []

    const initialArr = new Array(12).fill({ cm: Company, Yy1: Year, Mm1: 0, Tot: 0, Ltot: 0, ahuz: 0, cl: ClientId }).map((y, i) => ({ ...y, Mm1: (1 + +i > 9 ? 1 + +i : '0' + (1 + +i)) + "" }))

    const MAX_PARALLEL_QUERIES = 1;
    const observables = agentsArr$
    from(observables)
      .pipe(mergeMap(observable => observable, MAX_PARALLEL_QUERIES), takeUntil(this.destroy$))
      .subscribe({

        next: partialResults => {
          this.BizoimEach = this.BizoimEach.concat(partialResults);
        },
        complete: () => {

          console.log({ result: this.BizoimEach });

          this.BizoimEach = this.BizoimEach.reduce((p, c) => {

            if (c.recordset) {

              const y1 = c.recordset

              for (const i in y1) {
                const month = y1[i].Mm1
                let monthToUpdate = p.findIndex(pM => +pM.Mm1 === +month)
                if (monthToUpdate > -1) {
                  p[monthToUpdate] = { ...p[monthToUpdate], Tot: p[monthToUpdate].Tot + y1[i].Tot, Ltot: p[monthToUpdate].Ltot + y1[i].Ltot }

                  if (p[monthToUpdate].Tot) {
                    p[monthToUpdate].ahuz = (p[monthToUpdate].Ltot ? p[monthToUpdate].Tot / p[monthToUpdate].Ltot : p[monthToUpdate].Tot) * 100

                  }

                }
              }
            }

            return p
          }, initialArr)

          this.Loading = false


          setTimeout(() => {
            this.refreshSubjects('bizoimEach')
          }, 0);

        }
      }
      );

  }
  async handleGetAdminStatsMonthsSingle({ ClientId, Company, Year, Month }) {

    const agentsArr$ = this.agentsForAdmin.map(ag => this._ss.EachClientDohot(ClientId, Company, Month,Year, ag.AgentID).pipe(catchError(err => of({}))))

    this.BizoimEach2 = []

    const MAX_PARALLEL_QUERIES = 1;
    const observables = agentsArr$
    from(observables)
      .pipe(mergeMap(observable => observable, MAX_PARALLEL_QUERIES), takeUntil(this.destroy$))
      .subscribe({

        next: partialResults => {
          this.BizoimEach2 = this.BizoimEach2.concat(partialResults);
        },
        complete: () => {

          console.log({ result: this.BizoimEach2 });

          this.BizoimEach2 = this.BizoimEach2.reduce((p, c) => {

            if (c.recordset) {

              p = [...p,...c.recordset]
            }

            return p
          }, [])

          this.Loading = false


          setTimeout(() => {
            this.refreshSubjects('bizoimEach2')
          }, 0);

        }
      }
      );

  }

  refreshSubjects(mode: 'bizoim' | 'bizoimEach' | 'bizoimEach2' | 'oneTeudaInfo') {

    setTimeout(() => {


      if (mode === 'bizoim') {
        this.bizoimTotal$.next(this.Bizoim.reduce((p, c) => p + c.Tot, 0))
        this.bizoimAverage$.next(this.Bizoim.reduce((p, c) => p + c.Tot, 0) / this.Bizoim.length)
        return
      }

      if (mode === 'bizoimEach') {
        this.bizoimEachTotal$.next(this.BizoimEach.reduce((p, c) => p + c.Tot, 0))
        this.bizoimEachAverage$.next(this.BizoimEach.reduce((p, c) => p + c.Tot, 0) / this.BizoimEach.length)
        return
      }

      if (mode === 'bizoimEach2') {
        this.bizoimEach2Total$.next(this.BizoimEach2.reduce((p, c) => p + c.tsum, 0))
        this.bizoimEach2Average$.next(this.BizoimEach2.reduce((p, c) => p + c.tsum, 0) / this.BizoimEach2.length)
        return
      }

      if (mode === 'oneTeudaInfo') {
        this.oneTeudaInfoTotal$.next(this.OneTeudaInfo.reduce((p, c) => p + c.prc, 0))
        this.oneTeudaInfoAverage$.next(this.OneTeudaInfo.reduce((p, c) => p + c.prc, 0) / this.OneTeudaInfo.length)
        return
      }
    }, 0);

  }


  changeMode(makeActiveElm: HTMLDivElement, disableActive: HTMLDivElement) {

    disableActive.classList.remove('active')
    makeActiveElm.classList.add('active')
  }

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

  public ChangeMonth() {

    this.Bizoim = []

    for (let x = 0; x < this.BizoimSwitch.length; x++) {
      if (this.BizoimSwitch[x].Mm1 === this.form.controls['Month'].value && this.BizoimSwitch[x].Yy1 === this.test2 && this.BizoimSwitch[x].cm === this.CompanyChoosen) {
        this.Bizoim.push(this.BizoimSwitch[x])
      }
    }

    this.AllClientsSearch = this.Bizoim

  }


  public ChangeCompany() {

    this.form.controls['Month'].reset()

    this.CompanyChoosen = JSON.parse(this.form.controls['Company'].value)

    this.AllClientsSearch = []

    for (let x = 0; x < this.BizoimSwitch.length; x++) {
      if (this.BizoimSwitch[x].cm === JSON.parse(this.form.controls['Company'].value) && this.BizoimSwitch[x].Mm1 === this.test && this.BizoimSwitch[x].Yy1 === this.test2) {
        this.AllClientsSearch.push(this.BizoimSwitch[x])
      }
    }

    this.Bizoim = this.AllClientsSearch

    this.refreshSubjects('bizoim')
  }

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>

  public BackToDohotBizoim() {


    if (this.FirstPage === true) {
      // this.router.navigate(['dohotbizoim'])
      window.history.back()
    }

    if (this.SecondPage === true) {
      this.SecondPage = false
      this.FirstPage = true
      this.BizoimEach = null
      this.refreshSubjects('bizoim')
    }

    if (this.ThirdPage === true) {
      this.ThirdPage = false
      this.SecondPage = true
      this.BizoimEach2 = null
      this.refreshSubjects('bizoimEach')
    }

    if (this.FourthPage === true) {
      this.FourthPage = false
      this.ThirdPage = true
      this.OneTeudaInfo = null
      this.refreshSubjects('bizoimEach2')
    }


  }
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>
  public OneTeuda(number) {

    this.ThirdPage = false
    this.FourthPage = true

    this._ss.GetOneTeudaDohot(number).subscribe(
      res => {

        this.OneTeudaInfo = res
        this.OneTeudaInfo = this.OneTeudaInfo.recordset

        this.refreshSubjects('oneTeudaInfo')


      }
    )

  }

  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>


  //THIS IS IN THE SAME PAGE NOT IN NEW PAGE
  async MoveToDohotBizoimLekohotEachYear({ ClientId, AgentId, Company, Year, Client_Name }) {
    //cl,b.ag,b.cm,b.Yy1

    this.currentClientNameAndID = `${ClientId}${Client_Name ? ' - ' + Client_Name : ''}`

    this.Loading = true
    this.FirstPage = false
    this.SecondPage = true

    if (this.admin && this.isInAdminPage) {

      await this.handleGetAdminStatsMonths({ ClientId, Company, Year })
      return

    }


    this._ss.EachClientDohotYear(ClientId, Company, Year, AgentId).subscribe(
      (res: any) => {

        // this.BizoimEach = res
        this.BizoimEach = res.recordset


        this.Loading = false


        this.refreshSubjects('bizoimEach')

      }
    )

  }

  async MoveToDohotBizoimLekohotEach(ClientId, Company, Month, Year) {

    this.Loading = true
    this.SecondPage = false
    this.ThirdPage = true

    if (this.admin && this.isInAdminPage) {

      await this.handleGetAdminStatsMonthsSingle({ ClientId, Company, Year, Month })
      return

    }

    this._ss.EachClientDohot(ClientId, Company, Month, Year).subscribe(
      (res: any) => {

        this.BizoimEach2 = res.recordset

        this.Loading = false

        this.refreshSubjects('bizoimEach2')

      }
    )
  }


  //=====================================================================================================================================================================================================================================================================>
  public SearchClear() {

    this.Bizoim = this.BizoimSwitch

    this.form.reset()

    this.refreshSubjects('bizoim')

  }
  //=====================================================================================================================================================================================================================================================================>
  //=====================================================================================================================================================================================================================================================================>


  public SearchClient() {

    const searchInput = this.form.controls['ClientSearch'].value?.toLowerCase?.()
    const searchInputLength = searchInput?.length

    this.Bizoim = []

    this.refreshSubjects('bizoim')

    if (!searchInput) {
      this.Bizoim = this.BizoimSwitch
      return
    }


    if (searchInputLength <= 2) {
      for (let x = 0; x < this.AllClientsSearch.length; x++) {
        if (this.AllClientsSearch[x].Client_Name.toString().slice(0, searchInputLength).toLowerCase() === searchInput ||
          this.AllClientsSearch[x].ClientId.toString().slice(0, searchInputLength).toLowerCase() === searchInput
        ) {
          this.Bizoim.push(this.AllClientsSearch[x])
        }
      }
      return
    }


    for (let x = 0; x < this.AllClientsSearch.length; x++) {

      for (let z = 0; z < 50; z++) {

        const len = searchInputLength + z

        if (this.AllClientsSearch[x].Client_Name.toString().slice(z, len) === searchInput) {
          this.Bizoim.push(this.AllClientsSearch[x])
          break;
        }

        if (this.AllClientsSearch[x].ClientId.toString().slice(z, len) === searchInput) {
          this.Bizoim.push(this.AllClientsSearch[x])
          break;
        }
      }
    }

    //=====================================================================================================================================================================================================================================================================>
    //=====================================================================================================================================================================================================================================================================>
  }

}
