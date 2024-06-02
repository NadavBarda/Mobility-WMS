import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReturnMonthHebrewPipe } from 'src/app/Pipes/return-month-hebrew.pipe';
import { MaterialModule } from '../material/material.module';
import { ReactiveFormsModule } from '@angular/forms';

@NgModule({
	declarations: [ReturnMonthHebrewPipe],
	imports: [MaterialModule, CommonModule],
	exports: [ReturnMonthHebrewPipe, MaterialModule, ReactiveFormsModule],
})
export class SharedModule {}
