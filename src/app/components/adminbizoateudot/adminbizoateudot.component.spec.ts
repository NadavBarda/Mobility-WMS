import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminbizoateudotComponent } from './adminbizoateudot.component';

describe('AdminbizoateudotComponent', () => {
  let component: AdminbizoateudotComponent;
  let fixture: ComponentFixture<AdminbizoateudotComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminbizoateudotComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminbizoateudotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
