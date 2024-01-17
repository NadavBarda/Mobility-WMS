import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReclamationPopupContentComponent } from './reclamation-popup-content.component';

describe('ReclamationPopupContentComponent', () => {
  let component: ReclamationPopupContentComponent;
  let fixture: ComponentFixture<ReclamationPopupContentComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReclamationPopupContentComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReclamationPopupContentComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
