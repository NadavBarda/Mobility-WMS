import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LikutClientsComponent } from './likut-clients.component';

describe('LikutClientsComponent', () => {
  let component: LikutClientsComponent;
  let fixture: ComponentFixture<LikutClientsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ LikutClientsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LikutClientsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
