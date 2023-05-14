import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { GraphComponent } from 'src/app/components/graph/graph.component';
import { SharedModule } from '../shared/shared.module';
import { ReactiveFormsModule } from '@angular/forms';

const routes: Routes = [
	{
		path: '',
		component: GraphComponent,
	},
];

@NgModule({
	imports: [RouterModule.forChild(routes)],
	exports: [RouterModule],
})
export class GraphRoutingModule {}

@NgModule({
	declarations: [GraphComponent],
	imports: [CommonModule, GraphRoutingModule, SharedModule],
})
export class GraphModule {}
