import {
  Component,
  Input,
  AfterViewInit,
  ChangeDetectorRef,
  OnChanges,
  SimpleChanges,
  ElementRef,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import confetti from 'canvas-confetti'; // <--- Import the library

@Component({
  selector: 'app-progress-bar',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './progress-bar.component.html',
  styleUrls: ['./progress-bar.component.scss'],
})
export class ProgressBarComponent implements AfterViewInit, OnChanges {
  @Input() percentage: number = 0;
  @Input() title: string = '';

  public currentWidth: number = 0;
  public endColor: string = '#f44336';
  public startColor: string = '#f44336';

  constructor(private cdr: ChangeDetectorRef, private el: ElementRef) {}

  ngAfterViewInit(): void {
    this.updateColor();
    this.animateProgress();
  }

  // Optional: Listen for changes if the percentage updates dynamically after load
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['percentage'] && !changes['percentage'].firstChange) {
      this.updateColor();
      this.animateProgress();
    }
  }

  private animateProgress() {
    setTimeout(() => {
      this.currentWidth = (this.percentage * 5) / 6;

      // Check for 100% and trigger confetti
      if (this.percentage >= 100) {
        this.triggerConfetti();
      }

      this.cdr.detectChanges();
    }, 100);
  }

  private triggerConfetti() {
    const rect = this.el.nativeElement.getBoundingClientRect();

    // 3. Calculate the center of the component relative to the window
    // We divide by window width/height to get a number between 0 and 1
    const x = (rect.left + rect.width / 2) / window.innerWidth;
    const y = (rect.top + rect.height / 2) / window.innerHeight;
    // Basic explosion from the center
    confetti({
      particleCount: 150,
      spread: 90,
      origin: { x, y },
      colors: ['#00ff08', '#0099ff', '#ffee00'],
      startVelocity: 20, // Default is 45. Try 15-25 for a small "pop".
      gravity: 1.2,
    });
  }

  private updateColor() {
    if (this.percentage <= 50) {
      this.startColor = '#f44336';
      this.endColor = '#f44336';
    } else if (this.percentage > 50 && this.percentage <= 75) {
      this.startColor = '#ff5e00ff';
      this.endColor = '#ffee00ff';
    } else if (this.percentage > 75) {
      this.startColor = '#00ff08ff';
      this.endColor = '#0099ffff';
    }
  }
}
