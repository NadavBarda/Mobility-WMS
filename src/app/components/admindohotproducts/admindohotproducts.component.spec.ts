import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdmindohotproductsComponent } from './admindohotproducts.component';

describe('AdmindohotproductsComponent', () => {
  let component: AdmindohotproductsComponent;
  let fixture: ComponentFixture<AdmindohotproductsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdmindohotproductsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdmindohotproductsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
