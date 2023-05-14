import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Routes } from '@angular/router';
import { DeveloperInfoComponent } from 'src/app/components/developer-info/developer-info.component';
import { MapComponent } from 'src/app/components/map/map.component';
import { SharedModule } from '../shared/shared.module';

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
	declarations: [DeveloperInfoComponent, MapComponent],
	imports: [CommonModule, DeveloperInfoRoutingModule, SharedModule],
})
export class DeveloperInfoModule {}
