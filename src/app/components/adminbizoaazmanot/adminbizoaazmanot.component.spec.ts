import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminbizoaazmanotComponent } from './adminbizoaazmanot.component';

describe('AdminbizoaazmanotComponent', () => {
  let component: AdminbizoaazmanotComponent;
  let fixture: ComponentFixture<AdminbizoaazmanotComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AdminbizoaazmanotComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminbizoaazmanotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
