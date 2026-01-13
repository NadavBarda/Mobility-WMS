import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReturnHebrewDatePipe } from 'src/app/Pipes/return-date-hebrew.pipe';
import { MaterialModule } from '../material/material.module';
import { ReactiveFormsModule } from '@angular/forms';
import { MapComponent } from 'src/app/components/map/map.component';
import { HomeGridItemComponent } from 'src/app/shared/components/home-grid-item/home-grid-item.component';

@NgModule({
  declarations: [ReturnHebrewDatePipe, MapComponent, HomeGridItemComponent],
  imports: [MaterialModule, CommonModule],
  exports: [
    ReturnHebrewDatePipe,
    MaterialModule,
    ReactiveFormsModule,
    MapComponent,
    HomeGridItemComponent,
  ],
})
export class SharedModule {}
