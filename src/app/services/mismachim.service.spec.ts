import { TestBed } from '@angular/core/testing';

import { MismachimService } from './mismachim.service';

describe('MismachimService', () => {
  let service: MismachimService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(MismachimService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
