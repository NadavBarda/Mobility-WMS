import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MivzaPopupComponent } from './mivza-popup.component';

describe('MivzaPopupComponent', () => {
  let component: MivzaPopupComponent;
  let fixture: ComponentFixture<MivzaPopupComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MivzaPopupComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MivzaPopupComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
