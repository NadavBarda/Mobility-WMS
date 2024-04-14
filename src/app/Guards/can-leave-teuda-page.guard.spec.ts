import { TestBed } from '@angular/core/testing';

import { CanLeaveTeudaPageGuard } from './can-leave-teuda-page.guard';

describe('CanLeaveTeudaPageGuard', () => {
  let guard: CanLeaveTeudaPageGuard;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    guard = TestBed.inject(CanLeaveTeudaPageGuard);
  });

  it('should be created', () => {
    expect(guard).toBeTruthy();
  });
});
