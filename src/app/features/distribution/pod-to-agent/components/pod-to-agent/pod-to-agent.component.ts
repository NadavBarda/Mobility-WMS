import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { map, switchMap, tap, catchError, finalize } from 'rxjs/operators';
import { ColumnDefinition } from 'tabulator-tables';
import { PodToAgentService } from '../../services/pod-to-agent.service';
import { PodToAgentResult } from '@interfaces/pod-to-agent';
import { TabulatorTableComponent } from '../../../../../shared/components/tabulator-table/tabulator-table.component';
import { SideBarComponent } from '../../../../../shared/components/side-bar/side-bar.component';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { StoreService } from '@services/store.service';
import { MatDialogModule } from '@angular/material/dialog';
import { PodCardComponent } from '../pod-card/pod-card.component';

@Component({
  selector: 'app-pod-to-agent',
  standalone: true,
  imports: [
    CommonModule,
    TabulatorTableComponent,
    SideBarComponent,
    MatProgressBarModule,
    MatDialogModule,
    PodCardComponent,
  ],
  templateUrl: './pod-to-agent.component.html',
  styleUrls: ['./pod-to-agent.component.scss'],
})
export class PodToAgentComponent {
  private readonly storeService = inject(StoreService);
  private readonly podService = inject(PodToAgentService);

  public readonly loading$ = new BehaviorSubject<boolean>(false);
  public readonly error$ = new BehaviorSubject<string | null>(null);

  public readonly columnNames: ColumnDefinition[] = [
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

  public readonly podData$: Observable<PodToAgentResult[]> = of(null).pipe(
    map(() => this.storeService.AgentIdConnected || localStorage.getItem('AgentId') || ''),
    tap(() => {
      this.loading$.next(true);
      this.error$.next(null);
    }),
    switchMap((agentId) => {
      if (!agentId) {
        this.loading$.next(false);
        return of([]);
      }
      return this.podService.getPodByAgentId(agentId).pipe(
        catchError((err) => {
          console.error('Error fetching POD data:', err);
          this.error$.next('שגיאה בטעינת נתונים מהשרת. אנא נסה שוב מאוחר יותר.');
          return of([]);
        }),
        finalize(() => this.loading$.next(false))
      );
    })
  );
}
