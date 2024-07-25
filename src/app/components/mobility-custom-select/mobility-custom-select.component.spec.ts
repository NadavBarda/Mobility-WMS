import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MobilityCustomSelectComponent } from './mobility-custom-select.component';

describe('MobilityCustomSelectComponent', () => {
  let component: MobilityCustomSelectComponent;
  let fixture: ComponentFixture<MobilityCustomSelectComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MobilityCustomSelectComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MobilityCustomSelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
