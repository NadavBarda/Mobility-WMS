import { TestBed } from '@angular/core/testing';

import { DohotService } from './dohot.service';

describe('DohotService', () => {
  let service: DohotService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DohotService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
