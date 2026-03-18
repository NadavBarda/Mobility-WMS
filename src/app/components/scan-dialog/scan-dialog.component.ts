import { HttpClient } from '@angular/common/http';
import { Component, inject, OnDestroy, OnInit } from '@angular/core';
import { MatDialogRef } from '@angular/material/dialog';
import { Product2 } from '@interfaces/all-products';
import { LikutBarcodeDefinition, LikutProductBarcode } from '@interfaces/likut';
import { AllProducts } from '@interfaces/SQL-morning-responses';
import { AlertService } from '@services/alert.service';
import { BarcodeService } from '@services/barcode.service';
import { BottomPopupService } from '@services/bottom-popup.service';
import { LikutScanService, generateDummyBarcodeFromDefinition } from '@services/likut-scan.service';
import { LikutService } from '@services/likut.service';
import { StorageService } from '@services/storage.service';
import { StoreService } from '@services/store.service';
import { decompress } from 'lz-string';
import { ProductsDbService } from 'src/app/shared/services/db/products.service';
import {
  BehaviorSubject,
  catchError,
  combineLatest,
  interval,
  map,
  Subject,
  take,
  takeUntil,
  throwError,
} from 'rxjs';

@Component({
  selector: 'app-scan-dialog',
  templateUrl: './scan-dialog.component.html',
  styleUrls: ['./scan-dialog.component.scss'],
})
export class ScanDialogComponent implements OnInit, OnDestroy {
  private _likut = inject(LikutService);
  private _barcode = inject(BarcodeService);
  private _bottomPopup = inject(BottomPopupService);
  private _alert = inject(AlertService);
  private _likutScanService = inject(LikutScanService);
  private http = inject(HttpClient);
  private _storage = inject(StorageService);
  private _productsDb = inject(ProductsDbService);

  _likutScan = inject(LikutScanService);
  _ss = inject(StoreService);

  CustomerInformation = this._storage.getAndParseCustomerInformation() as any;

  constructor(public dialogRef: MatDialogRef<ScanDialogComponent>) {}

  destroy$ = new Subject<void>();
  allProductsForAddNewProductPopup: AllProducts[] = [];
  allProducts: any;
  response;
  weight;
  tokef;
  qty;
  packId;
  CustImageDomain: string = this._ss.CustomerInformation?.CustImageDomain;
  showButton: boolean = false;

  async ngOnInit(): Promise<void> {
    // let products: any = localStorage.getItem('AllProducts') || '';
    // products = JSON.parse(decompress(products)) as Product2[] | '';
    const productsDb = await this._productsDb.getAllProducts();
    let products: any = productsDb || [];

    this.allProducts = (products as AllProducts[]).reduce((p, c) => {
      delete c.Stock;
      p[c.ProductId] = c;
      return p;
    }, {});
    this.allProductsForAddNewProductPopup = products;

    this.handleLikutScannerFunctionality();

    // console.log('allProductsForAddNewProductPopup ' + this.allProductsForAddNewProductPopup);
  }
  openSnackbarForNoBarcode(barcodeScan: string) {
    this._bottomPopup.show(`לא נמצא פריט${barcodeScan}`);
  }

  checkIfExistStickyItem() {
    const body = {};
    this.http
      .post(this.CustomerInformation.CustServer + '/mobil/likut/printMadbeka', body, {
        headers: { 'Content-Type': 'application/json' },
        responseType: 'text',
        observe: 'response',
      })
      .subscribe({
        next: (response) => {
          if (response.status === 200) {
            console.log('Success:', response.body);
            this.showButton = true;
          }
        },
        error: (error) => {
          if (error.status === 404) {
            console.log('Endpoint not found (404)');
          } else {
            console.log('Other error:', error);
          }
          this.showButton = false;
        },
      });
  }

  productSticker() {
    const body = {
      ProductId: this.response.ProductId,
      weight: this.weight,
      tokef: this.tokef,
      packId: this.packId,
    };

    this.http
      .post(this.CustomerInformation.CustServer + '/mobil/likut/printMadbeka', body, {
        headers: { 'Content-Type': 'application/json' },
        responseType: 'text',
        observe: 'response',
      })
      .subscribe({
        next: (response) => {
          if (response.status === 200) {
            console.log('Success:', response.body);
          }
        },
        error: (error) => {
          if (error.status === 404) {
            console.log('Endpoint not found (404)');
          } else {
            console.log('Other error:', error);
          }
        },
      });
  }

  handleLikutScannerFunctionality() {
    this._barcode
      .createBarcodeStream()
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (barcodeScan) => {
        // if (this.canAddNewItemsAsMelaket || this.isLikutMekabel) {
        const definitions = this._likutScan.getBarcodesDefinitions([], {
          shouldFilterByRelevantTask: false,
        });
        // console.log('definitions ' + JSON.stringify(definitions));
        const relevantBarcodeDefinition: LikutBarcodeDefinition | any =
          this._likutScan.matchBarcodeToCorrectDefinition(barcodeScan, definitions);
        // const { barcodeScan, relevantBarcodeDefinition.definition } = payload;

        console.log('relevantBarcodeDefinition ' + JSON.stringify(relevantBarcodeDefinition));
        if (relevantBarcodeDefinition) {
          this.checkIfExistStickyItem();
          console.log(barcodeScan);
          const prod: LikutProductBarcode | any = this.allProductsForAddNewProductPopup.find(
            (prod) => prod.ProductId === relevantBarcodeDefinition.productWithBarcode.ProductId
          );
          console.log('prod ' + JSON.stringify(prod));
          if (!prod) {
            this.openSnackbarForNoBarcode(barcodeScan);
            return;
          }
          this.response = prod;
          this.weight = this.deconstructBarcode(barcodeScan).weight;
          this.tokef = this._likutScanService.barcodeToTokef({
            barcode: barcodeScan,
            definition: relevantBarcodeDefinition.definition,
          });
          this.tokef = this.tokef?.replace('/', '') ?? this.tokef;
          console.log(this.tokef);
          this.qty = this._likutScanService.barcodeToQuantity({
            barcode: barcodeScan,
            location: relevantBarcodeDefinition.definition.QtyLoc,
            length: relevantBarcodeDefinition.definition.QtyLen,
            dot: relevantBarcodeDefinition.definition.QtyDot,
          });
          this.packId = this._likutScanService.barcodeToPackId({
            barcode: barcodeScan,
            definition: relevantBarcodeDefinition.definition,
          });
          if (!this.response) {
            return;
          }
        } else {
          this.openSnackbarForNoBarcode(barcodeScan);
        }
      });
  }

  deconstructBarcode(barcode: string): { barcode: string; weight: number } {
    barcode = barcode
      .trim()
      .split('')
      .filter(
        (char) =>
          char !== this._barcode.barcodePrefixCharacter &&
          char !== this._barcode.barcodeSuffixCharacter
      )
      .join('');

    const weight = +barcode.slice(7, 12) / 1000;
    barcode = barcode.slice(1, 7);
    return { barcode, weight };
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  closeDialog() {
    this.dialogRef.close('Dialog closed!');
  }
}
function payload(payload: any, arg1: { relevantBarcodeDefinition: any; '': any }) {
  throw new Error('Function not implemented.');
}
