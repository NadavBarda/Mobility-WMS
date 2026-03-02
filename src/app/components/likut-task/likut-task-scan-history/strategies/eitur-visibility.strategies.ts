import { MustFillEiturDict } from '@interfaces/likut';

export interface EiturVisibilityStrategy {
  appliesTo(url: string): boolean;
  shouldShow(conditions: string[]): boolean;
}

export class MekabelStrategy implements EiturVisibilityStrategy {
  appliesTo(url: string): boolean {
    return url.includes('mekabel');
  }
  shouldShow(conditions: string[]): boolean {
    return conditions.includes(MustFillEiturDict.onlyForMekabel);
  }
}

export class ChangeWarehouseStrategy implements EiturVisibilityStrategy {
  appliesTo(url: string): boolean {
    return url.includes('warehouse');
  }
  shouldShow(conditions: string[]): boolean {
    return conditions.includes(MustFillEiturDict.changeWarehouse);
  }
}
