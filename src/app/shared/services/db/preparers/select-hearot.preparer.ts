import { IDataPreparer } from '../base-offline.repository';

export interface SelectHearaItem {
  id?: number;
  ag?: string;
  num?: number;
  decc?: string;
  cm?: number;
  [key: string]: any;
}

export class SelectHearotPreparer implements IDataPreparer<SelectHearaItem, SelectHearaItem> {
  public prepare(items: SelectHearaItem[]): SelectHearaItem[] {
    if (!items || !Array.isArray(items)) return [];
    return items.map((item, index) => ({
      ...item,
      id: index + 1,
    }));
  }
}
