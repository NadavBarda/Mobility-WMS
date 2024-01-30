import { TestBed } from '@angular/core/testing';

import { MustIncludeProductsService } from './must-include-products.service';

describe('MustIncludeProductsService', () => {
  let service: MustIncludeProductsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MustIncludeProductsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
