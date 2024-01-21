import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ReclamationFinishComponent } from './reclamation-finish.component';

describe('ReclamationFinishComponent', () => {
  let component: ReclamationFinishComponent;
  let fixture: ComponentFixture<ReclamationFinishComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ReclamationFinishComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReclamationFinishComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
