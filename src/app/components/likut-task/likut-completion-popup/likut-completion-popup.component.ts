import { Component, EventEmitter, Output } from '@angular/core';

@Component({
  selector: 'app-likut-completion-popup',
  templateUrl: './likut-completion-popup.component.html',
  styleUrls: ['./likut-completion-popup.component.scss'],
  standalone: true,
})
export class LikutCompletionPopupComponent {
  @Output() readonly closePopup = new EventEmitter<boolean>();

  onClose(result: boolean) {
    this.closePopup.emit(result);
  }
}
