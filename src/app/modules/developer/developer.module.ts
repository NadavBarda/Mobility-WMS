import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { DeveloperInfoComponent } from 'src/app/components/developer-info/developer-info.component';
import { SharedModule } from '../shared/shared.module';
import { CanvasPopupComponent } from 'src/app/components/canvas-popup/canvas-popup.component';
import { MatIconModule } from '@angular/material/icon';
// import { NgxPanZoomModule } from 'ngx-panzoom';

const routes: Routes = [
	{
		path: '',
		component: DeveloperInfoComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class DeveloperInfoRoutingModule {}

@NgModule({
	declarations: [DeveloperInfoComponent],
	imports: [CommonModule, DeveloperInfoRoutingModule, SharedModule, CanvasPopupComponent, MatIconModule],
})
export class DeveloperInfoModule {}
