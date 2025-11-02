import { Component, EventEmitter, inject, Output } from '@angular/core';
import { LikutService } from '@services/likut.service';
import { TextService } from '@services/text.service';
import { NgClass } from '@angular/common';
import { MatInputModule } from '@angular/material/input';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-second-header',
  templateUrl: './second-header.component.html',
  styleUrls: ['./second-header.component.scss'],
  standalone: true,
  imports: [NgClass, MatInputModule, ReactiveFormsModule, MatAutocompleteModule, MatButtonModule],
})
export class SecondHeaderComponent {
  public _likut = inject(LikutService);
  public _text = inject(TextService);
  teudaName = 'העברה בין מחסנים';

  @Output() readonly popupEvent = new EventEmitter<boolean>();

  openPopup() {
    this.popupEvent.emit(true);
  }
}
