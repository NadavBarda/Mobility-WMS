import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohbakaraComponent } from './dohbakara.component';

describe('DohbakaraComponent', () => {
  let component: DohbakaraComponent;
  let fixture: ComponentFixture<DohbakaraComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DohbakaraComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DohbakaraComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
