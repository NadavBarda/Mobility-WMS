import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PasswordForBypassComponent } from './password-for-bypass.component';

describe('PasswordForBypassComponent', () => {
  let component: PasswordForBypassComponent;
  let fixture: ComponentFixture<PasswordForBypassComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PasswordForBypassComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PasswordForBypassComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
