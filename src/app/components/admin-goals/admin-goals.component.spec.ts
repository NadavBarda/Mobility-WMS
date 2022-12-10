import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminGoalsComponent } from './admin-goals.component';

describe('AdminGoalsComponent', () => {
  let component: AdminGoalsComponent;
  let fixture: ComponentFixture<AdminGoalsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminGoalsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminGoalsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
