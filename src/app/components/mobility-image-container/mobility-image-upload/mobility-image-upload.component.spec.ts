import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MobilityImageUploadComponent } from './mobility-image-upload.component';

describe('MobilityImageUploadComponent', () => {
  let component: MobilityImageUploadComponent;
  let fixture: ComponentFixture<MobilityImageUploadComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ MobilityImageUploadComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MobilityImageUploadComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
