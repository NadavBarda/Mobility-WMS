import { Component, inject } from '@angular/core';
import { CommonModule, Location } from '@angular/common';
import { TextService } from '@services/text.service';

@Component({
  selector: 'app-process-success',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './process-success.component.html',
  styleUrls: ['./process-success.component.scss'],
})
export class ProcessSuccessComponent {
  textService = inject(TextService);
  location = inject(Location);

  handleBackBtn() {
    this.location.back();
  }
}
