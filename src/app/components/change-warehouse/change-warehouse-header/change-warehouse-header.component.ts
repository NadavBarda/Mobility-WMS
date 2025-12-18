import {
  ChangeDetectionStrategy,
  Component,
  EventEmitter,
  inject,
  Input,
  Output,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { TextService } from '@services/text.service';
import { SideBarComponent } from 'src/app/shared/components/side-bar/side-bar.component';

@Component({
  selector: 'app-change-warehouse-header',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, SideBarComponent],
  templateUrl: './change-warehouse-header.component.html',
  styleUrls: ['./change-warehouse-header.component.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ChangeWarehouseHeaderComponent {
  @Input() productSearch: FormControl;
  @Input() totalShown: number | null;
  @Input() orderInProcess: boolean;
  @Input() headerAbsolute: boolean = true;
  @Input() showBurgerMenu: boolean = false;

  @Output() finishTask = new EventEmitter<void>();
  @Output() clearSearch = new EventEmitter<void>();
  @Output() openBarcodePopup = new EventEmitter<void>();

  public textService = inject(TextService);
}
