import { IDataPreparer } from '../base-offline.repository';
import { GetAllPricesAll } from '@interfaces/SQL-morning-responses';

const NO_COMPANY_SYMBOL = '000';

export class SpecPricesPreparer implements IDataPreparer<GetAllPricesAll, GetAllPricesAll> {
  public prepare(specPrices: GetAllPricesAll[]): GetAllPricesAll[] {
    const preparedPrices: GetAllPricesAll[] = [];

    for (const p of specPrices) {
      if (!p.ProductId || !p.ClientId) continue;
      const compId = p.company || NO_COMPANY_SYMBOL;
      const uniqueId = `${compId}_${p.ClientId}_${p.ProductId}`;

      (p as any).UniqueId = uniqueId;
      preparedPrices.push(p);
    }

    return preparedPrices;
  }
}
