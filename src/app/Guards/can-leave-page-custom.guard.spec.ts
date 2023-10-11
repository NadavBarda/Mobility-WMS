import { TestBed } from '@angular/core/testing';

import { CanLeavePageCustomGuard } from './can-leave-page-custom.guard';

describe('CanLeavePageCustomGuard', () => {
  let guard: CanLeavePageCustomGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(CanLeavePageCustomGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
