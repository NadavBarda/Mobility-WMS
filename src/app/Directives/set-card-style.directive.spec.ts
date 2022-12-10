import { HttpClient } from '@angular/common/http';
import { StoreService } from '../services/store.service';
import { SetCardStyleDirective } from './set-card-style.directive';

describe('SetCardStyleDirective', () => {
  let _ss: StoreService;
  let httpClientSpy: jasmine.SpyObj<HttpClient>;

  const mockElementRef: any = {
    nativeElement: {
      offsetWidth: 100,
    },
  };

  beforeEach(() => {
    httpClientSpy = jasmine.createSpyObj('HttpClient', ['get']);
    _ss = new StoreService(httpClientSpy);
  });

  it('should create an instance', () => {
    const directive = new SetCardStyleDirective(mockElementRef, _ss);
    expect(directive).toBeTruthy();
  });
});
