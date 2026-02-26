import { AlertService } from '@services/alert.service';
import { StoreService } from '@services/store.service';
import { ScanHistoryItem } from 'src/app/Interfaces/likut';
import { combineLatest, map, Subject, takeUntil } from 'rxjs';
import { LikutService } from 'src/app/services/likut.service';
import { LikutScanService } from '@services/likut-scan.service';
import { Component, inject, Inject, OnDestroy, OnInit } from '@angular/core';
import { LikutTaskScanHistoryService } from './likut-task-scan-history.service';
import { MatDialog, MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { EditTokefDialogComponent } from './edit-tokef-dialog/edit-tokef-dialog.component';
import { EditEiturDialogComponent } from './edit-eitur-dialog/edit-eitur-dialog.component';

@Component({
  selector: 'app-likut-task-scan-history',
  templateUrl: `./likut-task-scan-history.component.html`,
  styleUrls: ['./likut-task-scan-history.component.scss'],
  providers: [LikutTaskScanHistoryService],
})
export class LikutTaskScanHistoryComponent implements OnInit, OnDestroy {
  _likut = inject(LikutService);
  _likutScan = inject(LikutScanService);
  _alert = inject(AlertService);
  _storeService = inject(StoreService);
  public scanHistoryService = inject(LikutTaskScanHistoryService);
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
    this._likutScan.likutBarcodeScansDisplay$.pipe(takeUntil(this.destroy$)).subscribe((filter) => {
      if (!filter?.length) {
        this.dialogRef.close();
      }
    });

    this.checkIfPrintScanShouldBeShown();
  }

  private checkIfPrintScanShouldBeShown() {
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
          this._likutScan.saveTokefToScanItem(uuid, result);
        }
      });
  }

  editEitur(uuid: string) {
    const scanItem = this._likutScan.likutBarcodeScans$.value.find((s) => s.uuid === uuid);
    const eitur = scanItem?.eitur || '';

    this.dialog
      .open(EditEiturDialogComponent, {
        data: { uuid, eitur },
        width: '400px',
      })
      .afterClosed()
      .pipe(takeUntil(this.destroy$))
      .subscribe((result) => {
        if (result.submit) {
          this._likutScan.saveEiturToScanItem(uuid, result.eitur);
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
