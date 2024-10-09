import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TeudotPaginatedWithPopupComponent } from './teudot-paginated-with-popup.component';

describe('TeudotPaginatedWithPopupComponent', () => {
  let component: TeudotPaginatedWithPopupComponent;
  let fixture: ComponentFixture<TeudotPaginatedWithPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TeudotPaginatedWithPopupComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TeudotPaginatedWithPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
