import { Component, Input, inject } from '@angular/core';
import { Router } from '@angular/router';
import { CommonModule } from '@angular/common';
import { SideBarItem } from '@interfaces/side-bar';
import { MatIconModule } from '@angular/material/icon';
import { StoreService } from 'src/app/services/store.service';
import { LOGO_TO_DISPLAY } from 'src/startup';
import { MatButtonModule } from '@angular/material/button';
import { MenuButtonComponent } from 'src/app/components/menu-button/menu-button.component';

@Component({
  selector: 'app-side-bar',
  standalone: true,
  imports: [CommonModule, MatIconModule, MatButtonModule, MenuButtonComponent],
  templateUrl: './side-bar.component.html',
  styleUrls: ['./side-bar.component.scss'],
})
export class SideBarComponent {
  @Input() width: string = '250px';
  @Input() items: SideBarItem[] = [];

  public _ss = inject(StoreService);
  private _router = inject(Router);
  public logo = LOGO_TO_DISPLAY;

  goHome() {
    this._ss.closeMenu();
    this._router.navigate(['/home']);
  }
}
