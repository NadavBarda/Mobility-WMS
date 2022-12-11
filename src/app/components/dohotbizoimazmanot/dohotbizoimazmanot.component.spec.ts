import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotbizoimazmanotComponent } from './dohotbizoimazmanot.component';

describe('DohotbizoimazmanotComponent', () => {
  let component: DohotbizoimazmanotComponent;
  let fixture: ComponentFixture<DohotbizoimazmanotComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [DohotbizoimazmanotComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DohotbizoimazmanotComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
