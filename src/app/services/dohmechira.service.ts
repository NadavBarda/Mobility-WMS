import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class DohmechiraService {
  searchProducts(query: string, allProducts: any[]): any[] {
    if (!query || query.trim().length === 0) {
      return allProducts.slice(0, 100);
    }

    const lowerQuery = query.toString().toLowerCase();

    return allProducts
      .filter((product) => {
        const matchesMain =
          product.Product_Name?.toString().toLowerCase().includes(lowerQuery) ||
          product.ProductId?.toString().toLowerCase().includes(lowerQuery) ||
          product.ItemExtra1?.toString().toLowerCase().includes(lowerQuery);

        const matchesBarcode =
          query.length > 2 && product.ItemBarcode?.toString().toLowerCase().includes(lowerQuery);

        return matchesMain || matchesBarcode;
      })
      .slice(0, 100);
  }

  searchClients(query: string, allClients: any[]): any[] {
    if (!query || query.trim().length === 0) {
      return allClients.slice(0, 100);
    }

    const lowerQuery = query.toString().toLowerCase();

    return allClients
      .filter((client) => {
        return (
          client.Client_Name?.toString().toLowerCase().includes(lowerQuery) ||
          client.ClientId?.toString().toLowerCase().includes(lowerQuery)
        );
      })
      .slice(0, 100);
  }
}
