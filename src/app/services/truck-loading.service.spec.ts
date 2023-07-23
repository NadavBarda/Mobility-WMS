import { TestBed } from '@angular/core/testing';

import { TruckLoadingService } from './truck-loading.service';

describe('TruckLoadingService', () => {
  let service: TruckLoadingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TruckLoadingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
