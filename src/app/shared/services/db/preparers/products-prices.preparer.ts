import { IDataPreparer } from '../base-offline.repository';
import { AllProductsPricess } from '@interfaces/SQL-morning-responses';

const NO_COMPANY_SYMBOL = '000';

export class ProductsPricesPreparer
  implements IDataPreparer<AllProductsPricess, AllProductsPricess>
{
  public prepare(prices: AllProductsPricess[]): AllProductsPricess[] {
    const preparedPrices: AllProductsPricess[] = [];

    for (const p of prices) {
      if (!p.it || !p.ClientId) continue;
      const compId = p.cm || NO_COMPANY_SYMBOL;
      // Unique key for products prices includes ClientId, ProductId (it), and Company (cm)
      const uniqueId = `${compId}_${p.ClientId}_${p.it}`;

      (p as any).UniqueId = uniqueId;
      preparedPrices.push(p);
    }

    return preparedPrices;
  }
}
