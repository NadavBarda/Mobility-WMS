import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminGoalsClientsComponent } from './admin-goals-clients.component';

describe('AdminGoalsClientsComponent', () => {
  let component: AdminGoalsClientsComponent;
  let fixture: ComponentFixture<AdminGoalsClientsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminGoalsClientsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminGoalsClientsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
