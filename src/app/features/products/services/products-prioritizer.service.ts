import { inject, Injectable } from '@angular/core';
import { IndexedDBService } from '@services/indexed-db.service';

@Injectable({
  providedIn: 'root',
})
export class ProductsPrioritizerService {
  dbService = inject(IndexedDBService);

  init() {}
}
