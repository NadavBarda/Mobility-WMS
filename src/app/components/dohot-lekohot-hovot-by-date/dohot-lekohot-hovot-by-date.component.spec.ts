import { ComponentFixture, TestBed } from '@angular/core/testing';

import { DohotLekohotHovotByDateComponent } from './dohot-lekohot-hovot-by-date.component';

describe('DohotLekohotHovotByDateComponent', () => {
  let component: DohotLekohotHovotByDateComponent;
  let fixture: ComponentFixture<DohotLekohotHovotByDateComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ DohotLekohotHovotByDateComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(DohotLekohotHovotByDateComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
