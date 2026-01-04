import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Galleryv2Component } from './galleryv2.component';

describe('Galleryv2Component', () => {
  let component: Galleryv2Component;
  let fixture: ComponentFixture<Galleryv2Component>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Galleryv2Component],
    }).compileComponents();

    fixture = TestBed.createComponent(Galleryv2Component);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
