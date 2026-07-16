import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { catchError, finalize } from 'rxjs/operators';
import { ColumnDefinition } from 'tabulator-tables';
import { PodToAgentService } from '../../services/pod-to-agent.service';
import { PodToAgentResult } from '@interfaces/pod-to-agent';
import { TabulatorTableComponent } from '../../../../../shared/components/tabulator-table/tabulator-table.component';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { StoreService } from '@services/store.service';
import { MatDialogModule } from '@angular/material/dialog';
import { PodCardComponent } from '../pod-card/pod-card.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MismachimeachComponent } from '../../../../../components/mismachimeach/mismachimeach.component';
import { decompress } from 'lz-string';

@Component({
  selector: 'app-pod-to-agent',
  standalone: true,
  imports: [
    CommonModule,
    TabulatorTableComponent,
    MatProgressBarModule,
    MatDialogModule,
    PodCardComponent,
    MatProgressSpinnerModule,
    MismachimeachComponent,
  ],
  templateUrl: './pod-to-agent.component.html',
  styleUrls: ['./pod-to-agent.component.scss'],
})
export class PodToAgentComponent implements OnInit {
  private readonly storeService = inject(StoreService);
  private readonly podService = inject(PodToAgentService);

  public readonly loading$ = new BehaviorSubject<boolean>(false);
  public readonly error$ = new BehaviorSubject<string | null>(null);

  public readonly columnNames: ColumnDefinition[] = [
    {
      title: 'סטטוס',
      field: 'PODStatus',
      hozAlign: 'center',
      headerHozAlign: 'center',
      formatter: (cell) => {
        const val = cell.getValue();
        if (val === '1') {
          return '<span class="status-sticker delivered">סופק</span>';
        } else if (val === '0') {
          return '<span class="status-sticker not-delivered">לא סופק</span>';
        }

        return '';
      },
    },
    { title: 'מספר מסמך', field: 'docnum', hozAlign: 'center', headerHozAlign: 'center' },
    { title: 'קוד לקוח', field: 'ClientID', hozAlign: 'center', headerHozAlign: 'center' },
    { title: 'שם לקוח', field: 'ClientName', hozAlign: 'right', headerHozAlign: 'right' },
    { title: 'סוג מסמך', field: 'DocTypeName', hozAlign: 'right', headerHozAlign: 'right' },
    { title: 'עיר', field: 'city', hozAlign: 'right', headerHozAlign: 'right' },
    { title: 'כתובת', field: 'Address', hozAlign: 'right', headerHozAlign: 'right' },
    {
      title: 'תאריך מסירה',
      field: 'PODDate',
      hozAlign: 'center',
      headerHozAlign: 'center',
      formatter: (cell) => {
        const val = cell.getValue();
        if (!val) return '';
        try {
          return new Date(val).toLocaleDateString('he-IL');
        } catch {
          return val;
        }
      },
    },
    { title: 'סוכן', field: 'UserName', hozAlign: 'right', headerHozAlign: 'right' },
    { title: 'קוד סוכן', field: 'AgentCodeID', hozAlign: 'center', headerHozAlign: 'center' },
  ];

  public podData$!: Observable<PodToAgentResult[]>;

  ngOnInit(): void {
    const agentId = this.storeService.AgentIdConnected || localStorage.getItem('AgentId') || '';
    if (!agentId) {
      this.podData$ = of([]);
      return;
    }

    this.loading$.next(true);
    this.error$.next(null);

    this.podData$ = this.podService.getPodByAgentId(agentId).pipe(
      catchError((err) => {
        console.error('Error fetching POD data:', err);
        this.error$.next('שגיאה בטעינת נתונים מהשרת. אנא נסה שוב מאוחר יותר.');
        return of([]);
      }),
      finalize(() => this.loading$.next(false))
    );
  }

  public LoadingSeeTeuda = false;
  public SeeTeudaLoaded = false;
  public TeudotEach: any[] = [];
  public selectedPod: PodToAgentResult | null = null;
  public custVAT = 0;

  public openTeuda(item: PodToAgentResult): void {
    this.selectedPod = item;
    this.LoadingSeeTeuda = true;
    this.SeeTeudaLoaded = false;

    if (this.storeService.CustomerInformation?.DisplayWithVat === '1') {
      if (!this.storeService.valueAddedTax) {
        try {
          const clients = JSON.parse(decompress(localStorage.getItem('AllClients') || '[]'));
          this.storeService.valueAddedTax = clients[0]?.CustVat || 0;
        } catch (e) {
          console.error('Error reading VAT:', e);
        }
      }
      this.custVAT = this.storeService.valueAddedTax || 0;
    }

    const docDocNum = item.docnum;
    const docDocType = String(item.TeudaType);
    const company = (item as any).Company || 1;

    this.storeService
      .GetOneTeudaAgentNew({ DocDocNum: docDocNum, DocDocType: docDocType }, company)
      .subscribe({
        next: (res: any) => {
          let records = res.recordset || [];
          if (this.storeService.CustomerInformation?.DisplayWithVat === '1') {
            records = records.map((td: any) => ({
              ...td,
              DocPrice: td.DocPrice * (1 + this.custVAT / 100),
              DocTotalRow: td.DocTotalRow * (1 + this.custVAT / 100),
            }));
          }
          this.TeudotEach = records;
          this.SeeTeudaLoaded = true;
          this.LoadingSeeTeuda = false;
        },
        error: (err) => {
          console.error('Error fetching document details:', err);
          this.LoadingSeeTeuda = false;
        },
      });
  }

  public onClosePopup(): void {
    this.SeeTeudaLoaded = false;
    this.LoadingSeeTeuda = false;
    this.TeudotEach = [];
    this.selectedPod = null;
  }

  public onCellClicked(event: { field: string; rowData: any }): void {
    if (event.rowData) {
      this.openTeuda(event.rowData);
    }
  }
}
