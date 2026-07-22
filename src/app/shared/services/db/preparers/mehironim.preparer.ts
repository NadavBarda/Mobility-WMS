import { IDataPreparer } from '../base-offline.repository';

export interface MehironItem {
  pl: string;
  it: string;
  prc?: number;
  dsc?: number;
  mn?: number;
  prof?: number;
  ag: string;
  cm: number;
  UniqueId?: string;
  [key: string]: any;
}

export class MehironimPreparer implements IDataPreparer<MehironItem, MehironItem> {
  public prepare(items: MehironItem[]): MehironItem[] {
    if (!items || !Array.isArray(items)) return [];

    const preparedItems: MehironItem[] = [];
    for (const item of items) {
      if (!item || item.pl === undefined || item.it === undefined) continue;

      const ag = item.ag !== undefined && item.ag !== null ? item.ag : '';
      const cm = item.cm !== undefined && item.cm !== null ? item.cm : '';
      const pl = item.pl !== undefined && item.pl !== null ? item.pl : '';
      const it = item.it !== undefined && item.it !== null ? item.it : '';

      // Primary key made of ag + cm + pl + it
      const uniqueId = `${ag}_${cm}_${pl}_${it}`;
      item.UniqueId = uniqueId;

      preparedItems.push(item);
    }
    return preparedItems;
  }
}
