import { IDataPreparer } from '../base-offline.repository';
import { AllProducts, AllProductsLikut } from '@interfaces/SQL-morning-responses';

type ProductsTypes = AllProducts | AllProductsLikut;

export class ProductsPreparer implements IDataPreparer<ProductsTypes, ProductsTypes> {
  private readonly collator = new Intl.Collator('he-il', { numeric: true, sensitivity: 'base' });
  private readonly noCompanySymbol = '000';

  public prepare(productsResponse: ProductsTypes[]): ProductsTypes[] {
    if (!productsResponse || productsResponse.length === 0) {
      return [];
    }

    const uniqueProducts = this.filterAndDeduplicate(productsResponse);

    const skip = false;

    if (!skip && this.hasDefaultOrderBy(uniqueProducts)) {
      this.sortByDefaultOrderBy(uniqueProducts);
    }

    this.assignOriginalIndices(uniqueProducts);

    return uniqueProducts;
  }

  /**
   * Filters out invalid items and removes duplicates by assigning a primary key (UniqueId).
   */
  private filterAndDeduplicate(products: ProductsTypes[]): ProductsTypes[] {
    const uniqueProducts: ProductsTypes[] = [];
    const seenIds = new Set<string>();
    const duplicates: string[] = [];

    for (let i = 0; i < products.length; i++) {
      const p = products[i];
      if (!p.ProductId) continue;

      const compId = (p as any).company || (p as any).ItemCompany || this.noCompanySymbol;
      const uniqueId = `${compId}_${p.ProductId}`;

      if (seenIds.has(uniqueId)) {
        duplicates.push(uniqueId);
        continue;
      }

      seenIds.add(uniqueId);
      (p as any).UniqueId = uniqueId;
      uniqueProducts.push(p);
    }

    if (duplicates.length > 0) {
      console.warn(
        `[DB-Sync] Detected ${duplicates.length} duplicate ProductIds. These will be filtered out.`
      );
    }

    return uniqueProducts;
  }

  /**
   * Checks if any product in the list contains a DefaultOrderBY or DefaultOrderBy property.
   */
  private hasDefaultOrderBy(products: ProductsTypes[]): boolean {
    return products.some((p) => {
      const val = (p as any).DefaultOrderBY ?? (p as any).DefaultOrderBy;
      return val !== undefined && val !== null && String(val).trim() !== '';
    });
  }

  /**
   * Sorts products by DefaultOrderBY / DefaultOrderBy using a locale-sensitive numeric collator.
   */
  private sortByDefaultOrderBy(products: ProductsTypes[]): void {
    products.sort((a, b) => {
      const valA = String((a as any).DefaultOrderBY ?? (a as any).DefaultOrderBy ?? '');
      const valB = String((b as any).DefaultOrderBY ?? (b as any).DefaultOrderBy ?? '');
      return this.collator.compare(valA, valB);
    });
  }

  /**
   * Assigns sequential OriginalIndex to ensure Dexie indexed retrieval preserves preparation order.
   */
  private assignOriginalIndices(products: ProductsTypes[]): void {
    for (let i = 0; i < products.length; i++) {
      (products[i] as any).OriginalIndex = i;
    }
  }
}
