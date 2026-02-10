import { Component, OnInit, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AssignDriverService } from '../../services/assign-driver.service';

@Component({
  selector: 'app-assign-driver',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './assign-driver.component.html',
  styleUrls: ['./assign-driver.component.scss'],
})
export class AssignDriverComponent implements OnInit {
  assignDriverService = inject(AssignDriverService);
  loading$ = this.assignDriverService.loading$;

  ngOnInit(): void {
    this.assignDriverService.init();
  }
}
