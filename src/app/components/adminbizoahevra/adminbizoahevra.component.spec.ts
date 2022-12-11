import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminbizoahevraComponent } from './adminbizoahevra.component';

describe('AdminbizoahevraComponent', () => {
  let component: AdminbizoahevraComponent;
  let fixture: ComponentFixture<AdminbizoahevraComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminbizoahevraComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminbizoahevraComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
