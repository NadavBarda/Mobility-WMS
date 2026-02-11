import { Component, ChangeDetectionStrategy, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormControl } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { SideBarComponent } from 'src/app/shared/components/side-bar/side-bar.component';

@Component({
  selector: 'app-assign-driver-header',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, MatIconModule, SideBarComponent],
  templateUrl: './assign-driver-header.component.html',
  styleUrls: ['./assign-driver-header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AssignDriverHeaderComponent {
  @Input() control!: FormControl<string>;
  @Input() title: string = 'שיוך משימות הפצה';
}
