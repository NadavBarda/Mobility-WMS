import { IDataPreparer } from '../base-offline.repository';
import { AllProducts, AllProductsLikut } from '@interfaces/SQL-morning-responses';

type ProductsTypes = AllProducts | AllProductsLikut;

export class ProductsPreparer implements IDataPreparer<ProductsTypes, ProductsTypes> {
  public prepare(productsResponse: ProductsTypes[]): ProductsTypes[] {
    const uniqueProducts: ProductsTypes[] = [];
    const seenIds = new Set<string>();
    const duplicates: string[] = [];

    const noCompanySymbol = '000';

    for (let i = 0; i < productsResponse.length; i++) {
      const p = productsResponse[i];
      if (!p.ProductId) continue;
      const compId = (p as any).company || (p as any).ItemCompany || noCompanySymbol;
      const uniqueId = `${compId}_${p.ProductId}`;

      if (seenIds.has(uniqueId)) {
        duplicates.push(uniqueId);
        continue;
      }
      seenIds.add(uniqueId);
      (p as any).UniqueId = uniqueId;
      if ((p as any).OriginalIndex === undefined) {
        (p as any).OriginalIndex = i;
      }
      uniqueProducts.push(p);
    }

    if (duplicates.length > 0) {
      console.warn(
        `[DB-Sync] Detected ${duplicates.length} duplicate ProductIds. These will be filtered out.`
      );
    }

    return uniqueProducts;
  }
}
