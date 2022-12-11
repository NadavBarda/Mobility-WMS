import { ComponentFixture, TestBed } from '@angular/core/testing';
import { GraphComponent } from './graph.component';
import { StoreService } from 'src/app/services/store.service';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('GraphComponent', () => {
  let component: GraphComponent;
  let fixture: ComponentFixture<GraphComponent>;

  beforeEach(async () => {
    const _ssSpy = jasmine.createSpyObj<StoreService>('StoreService', ['CustomerInformation', ]);
    await TestBed.configureTestingModule({
      declarations: [GraphComponent],
      imports: [HttpClientTestingModule],
      providers: [
        { provide: StoreService, usevalue: _ssSpy }
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GraphComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  xit('should create', () => {
    expect(component).toBeTruthy();
  });
});
