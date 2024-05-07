import { TestBed } from '@angular/core/testing';

import { LikutWarehouseService } from './likut-warehouse.service';

describe('LikutWarehouseService', () => {
  let service: LikutWarehouseService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(LikutWarehouseService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
