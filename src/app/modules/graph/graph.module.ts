import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Routes, RouterModule } from '@angular/router';
import { GraphComponent } from 'src/app/components/graph/graph.component';


const routes: Routes = [
  {
    path: '', component: GraphComponent
  }
]


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class GraphRoutingModule { }




@NgModule({
  declarations: [],
  imports: [
    CommonModule,
    GraphRoutingModule
  ]
})
export class GraphModule { }
