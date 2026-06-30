import { IDataPreparer } from '../base-offline.repository';

const NO_COMPANY_SYMBOL = '000';

export class FilterMigvanPreparer implements IDataPreparer<any, any> {
  public prepare(items: any[]): any[] {
    const preparedItems: any[] = [];

    for (const item of items) {
      if (!item.it || item.mig === undefined) continue;
      const compId = item.cm || NO_COMPANY_SYMBOL;
      // Unique key includes mig, cm, and product code (it)
      const uniqueId = `${compId}_${item.mig}_${item.it}`;

      item.UniqueId = uniqueId;
      preparedItems.push(item);
    }

    return preparedItems;
  }
}
