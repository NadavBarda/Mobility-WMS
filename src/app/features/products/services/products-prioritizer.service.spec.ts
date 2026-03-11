import { TestBed } from '@angular/core/testing';

import { ProductsPrioritizerService } from './products-prioritizer.service';

describe('ProductsPrioritizerService', () => {
  let service: ProductsPrioritizerService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ProductsPrioritizerService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
