import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MobilityImageContainerComponent } from './mobility-image-container.component';

describe('MobilityImageContainerComponent', () => {
  let component: MobilityImageContainerComponent;
  let fixture: ComponentFixture<MobilityImageContainerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MobilityImageContainerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MobilityImageContainerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
