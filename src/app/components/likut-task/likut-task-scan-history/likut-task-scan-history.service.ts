import { Injectable, inject } from '@angular/core';
import { Router } from '@angular/router';
import { MustFillEiturDict } from '@interfaces/likut';
import { StoreService } from '@services/store.service';
import {
  ChangeWarehouseStrategy,
  EiturVisibilityStrategy,
  MekabelStrategy,
} from './strategies/eitur-visibility.strategies';

@Injectable()
export class LikutTaskScanHistoryService {
  private readonly storeService = inject(StoreService);
  private readonly router = inject(Router);

  private readonly strategies: EiturVisibilityStrategy[] = [
    new MekabelStrategy(),
    new ChangeWarehouseStrategy(),
  ];

  public showEiturColumn = false;

  constructor() {
    this.showEiturColumn = this.checkIfEiturColumnShouldBeShown();
  }

  private checkIfEiturColumnShouldBeShown(): boolean {
    const eiturConditions = this.storeService.CustomerInformation?.LikutScanner_MustFillEitur;
    if (!eiturConditions) return false;

    const conditions = (eiturConditions as string).split('_');

    if (conditions.includes(MustFillEiturDict.noCheck)) return false;
    if (conditions.includes(MustFillEiturDict.checkForAll)) return true;

    const activeStrategy = this.strategies.find((s) => s.appliesTo(this.router.url));
    return activeStrategy ? activeStrategy.shouldShow(conditions) : false;
  }
}
