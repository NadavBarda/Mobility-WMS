import { Component, inject, Inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { AlertService } from '@services/alert.service';
import { LikutScanService } from '@services/likut-scan.service';
import { StoreService } from '@services/store.service';
import { result } from 'cypress/types/lodash';
import { combineLatest, map, Subject, takeUntil } from 'rxjs';
import { ScanHistoryItem } from 'src/app/Interfaces/likut';
import { LikutService } from 'src/app/services/likut.service';
import { EditTokefDialogComponent } from './edit-tokef-dialog/edit-tokef-dialog.component';

@Component({
  selector: 'app-likut-task-scan-history',
  templateUrl: `./likut-task-scan-history.component.html`,
  styles: [
    `
      .wrapper {
        direction: rtl;
        padding: 0 clamp(10px, 3vw, 30px);
      }

      table {
        border-collapse: collapse;
        width: 100%;
        text-align: center;
        & td {
          border: 1px solid #e0e0e0;
        }
      }

      .calendarBtn {
        background-image: url('/assets/images/meeting_128.png');
        background-repeat: no-repeat;
        width: 40px;
        height: 40px;
        background-size: contain;
        background-position: center;
        background-color: transparent;
        border: none;
        outline: none;
        margin-left: 20px;
        margin-top: 5px;
        &:focus {
          outline: 2px solid black;
          outline-offset: 2px;
        }
      }

      .clickable-cell {
        cursor: pointer;

        &:focus {
          outline: 2px solid #007bff;
          outline-offset: 1px;
          box-shadow: 0 0 0 3px rgba(0, 123, 255, 0.25);
        }
      }
    `,
  ],
})
export class LikutTaskScanHistoryComponent implements OnInit, OnDestroy {
  _likut = inject(LikutService);
  _likutScan = inject(LikutScanService);
  _alert = inject(AlertService);
  _storeService = inject(StoreService);
  private dialogRef = inject(MatDialogRef<LikutTaskScanHistoryComponent>);

  constructor(@Inject(MAT_DIALOG_DATA) public data: ScanHistoryItem[], private dialog: MatDialog) {}

  destroy$ = new Subject<void>();

  // TODO instead of subscribing twice, calculate the values once in anyAddedInfo$
  anyEitur$ = this._likutScan.likutBarcodeScansDisplay$.pipe(
    map((scans) => scans.some((scan) => scan.eitur !== null))
  );
  anyTokef$ = this._likutScan.likutBarcodeScansDisplay$.pipe(
    map((scans) => scans.some((scan) => scan.tokef !== null))
  );
  anyAddedInfo$ = combineLatest([this.anyEitur$, this.anyTokef$]).pipe(
    map(([eitur, tokef]) => ({ eitur, tokef }))
  );

  isPrintScan: boolean = false;

  // TODO Instead of injecting, use a service to get the data, and then display it in the table
  ngOnInit() {
    this._likutScan.likutBarcodeScansDisplay$.subscribe((value) => console.log(value));

    this._likutScan.likutBarcodeScansDisplay$.pipe(takeUntil(this.destroy$)).subscribe((filter) => {
      if (!filter?.length) {
        this.dialogRef.close();
      }
    });

    this._storeService.printScans({}).subscribe({
      next: (response) => {
        if (response.status === 200) {
          console.log('Success:', response.body);
          this.isPrintScan = true;
        }
      },
      error: (error) => {
        if (error.status === 404) {
          console.log('Endpoint not found (404)');
        } else {
          console.log('Other error:', error);
        }
        this.isPrintScan = false;
      },
    });
  }

  onYesClick() {
    this.dialogRef.close();
  }

  editTokef(uuid: string) {
    this.dialog
      .open(EditTokefDialogComponent, {
        data: uuid,
        width: '400px',
      })
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe((result) => {
        if (result) {
          console.log(result);
          this._likutScan.saveTokefToScanItem(uuid, result);
        }
      });
  }

  changeTokefForAllLines() {
    this.dialog
      .open(EditTokefDialogComponent, {
        data: null,
        width: '400px',
      })
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe((result) => {
        if (result) {
          this._likutScan.changeTokefForAllLines(result);
        }
      });
  }

  async handlePrint(productId: string, tokef: string, qty: number, PackQTY: number) {
    const body = { ProductId: productId, Tokef: tokef, QTY: qty, PackQTY };
    const response = await this._alert.customConfirmAlertWithoutBackdropClose(`האם להדפיס?`);
    if (response) {
      this._storeService.printScans(body).subscribe({
        next: (res) => console.log('Success:', res),
        error: (err) => console.error('Error:', err),
      });
    }
  }

  async handlePrintAll() {
    const response = await this._alert.customConfirmAlertWithoutBackdropClose(
      `האם להדפיס את כל הרשומות?`
    );
    if (response) {
      this._likutScan.likutBarcodeScansDisplay$.subscribe((value) => {
        for (const scan of value) {
          const body = {
            ProductId: scan.productId,
            Tokef: scan.tokef,
            QTY: scan.qty,
            PackQTY: scan.packQty,
          };
          this._storeService.printScans(body).subscribe({
            next: (res) => console.log('Success:', res),
            error: (err) => console.error('Error:', err),
          });
        }
      });
    }
  }

  ngOnDestroy() {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
