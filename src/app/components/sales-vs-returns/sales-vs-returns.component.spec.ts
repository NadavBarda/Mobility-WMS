import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SalesVsReturnsComponent } from './sales-vs-returns.component';

describe('SalesVsReturnsComponent', () => {
  let component: SalesVsReturnsComponent;
  let fixture: ComponentFixture<SalesVsReturnsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SalesVsReturnsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SalesVsReturnsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
