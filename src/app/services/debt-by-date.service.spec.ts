import { TestBed } from '@angular/core/testing';

import { DebtByDateService } from './debt-by-date.service';

describe('DebtByDateService', () => {
  let service: DebtByDateService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DebtByDateService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
