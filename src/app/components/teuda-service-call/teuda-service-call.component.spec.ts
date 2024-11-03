import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeudaServiceCallComponent } from './teuda-service-call.component';

describe('TeudaServiceCallComponent', () => {
  let component: TeudaServiceCallComponent;
  let fixture: ComponentFixture<TeudaServiceCallComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TeudaServiceCallComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeudaServiceCallComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
