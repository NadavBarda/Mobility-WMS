import { Component, inject, Input, OnInit } from '@angular/core';
import { MenuButtonComponent } from '@components/menu-button/menu-button.component';
import { CommonModule } from '@angular/common';
import { StoreService } from '@services/store.service';
import { TextService } from '@services/text.service';
import { RouterModule } from '@angular/router';
import { MOBILITY_LOGO } from '@utils/constants';

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.scss'],
  standalone: true,
  imports: [MenuButtonComponent, CommonModule, RouterModule],
})
export class SidebarComponent implements OnInit {
  public _ss = inject(StoreService);
  public _text = inject(TextService);
  public imgSrc = MOBILITY_LOGO.DEFAULT;

  @Input() admin = '';

  ngOnInit() {
    const domain = this._ss.CustomerInformation?.CustImageDomain;
    this.imgSrc = domain ? `${domain}/companylogo.jpg` : MOBILITY_LOGO.DEFAULT;
  }

  handleImageError() {
    // If the image at this.imgSrc fails to load,
    // reset it to the default logo.
    this.imgSrc = MOBILITY_LOGO.DEFAULT;
  }

  handleUpdateTasks() {}
}
