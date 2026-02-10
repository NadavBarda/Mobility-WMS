import { TestBed } from '@angular/core/testing';

import { AssignDriverService } from './assign-driver.service';

describe('AssignDriverService', () => {
  let service: AssignDriverService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(AssignDriverService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
