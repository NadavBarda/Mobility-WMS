import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminactivComponent } from './adminactiv.component';

describe('AdminactivComponent', () => {
  let component: AdminactivComponent;
  let fixture: ComponentFixture<AdminactivComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminactivComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminactivComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
