import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MustFillEiturDict } from '@interfaces/likut';
import { StoreService } from '@services/store.service';

@Injectable()
export class LikutTaskScanHistoryService {
  private readonly storeService = inject(StoreService);
  private readonly router = inject(Router);

  public showEiturColumn = false;

  constructor() {
    this.showEiturColumn = this.checkIfEiturColumnShouldBeShown();
  }

  private checkIfEiturColumnShouldBeShown(): boolean {
    const eiturConditions = this.storeService.CustomerInformation?.LikutScanner_MustFillEitur;

    if (!eiturConditions) return false;
    const conditions = (eiturConditions as string).split('_');

    if (conditions.includes(MustFillEiturDict.noCheck)) return false;

    const isAll = conditions.includes(MustFillEiturDict.checkForAll);
    const isMekabelOnly = conditions.includes(MustFillEiturDict.onlyForMekabel);
    const isMekabelProcess = this.router.url.includes('mekabel');

    return isAll || (isMekabelProcess && isMekabelOnly);
  }
}
