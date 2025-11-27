import {
  Component,
  ViewChild,
  ElementRef,
  AfterViewInit,
  OnDestroy,
  forwardRef,
  Input,
  HostListener, // <-- Import HostListener
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import SignaturePad from 'signature_pad';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-signature-pad',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './signature-pad.component.html',
  styleUrls: ['./signature-pad.component.scss'],
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => SignaturePadComponent),
      multi: true,
    },
  ],
})
export class SignaturePadComponent implements AfterViewInit, OnDestroy, ControlValueAccessor {
  @ViewChild('signaturePadCanvas') signatureCanvas: ElementRef<HTMLCanvasElement>;

  @Input() penColor: string = 'rgb(0, 0, 0)';
  // We removed @Input() width and height

  private signaturePad: SignaturePad;

  // --- ControlValueAccessor Methods ---
  onChange = (_value: string) => {};
  onTouched = () => {};

  writeValue(value: any): void {
    if (value) {
      requestAnimationFrame(() => this.signaturePad?.fromDataURL(value));
    } else {
      this.signaturePad?.clear();
    }
  }

  registerOnChange(fn: any): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: any): void {
    this.onTouched = fn;
  }

  setDisabledState?(isDisabled: boolean): void {
    if (isDisabled) {
      this.signaturePad?.off();
    } else {
      this.signaturePad?.on();
    }
  }

  private endStrokeHandler = () => {
    this.onTouched(); // Mark as touched
    if (this.signaturePad.isEmpty()) {
      this.onChange(null); // Set value to null if empty
    } else {
      const data = this.signaturePad.toDataURL('image/png');
      this.onChange(data); // Emit the Base64 string
    }
  };

  ngAfterViewInit() {
    const canvas = this.signatureCanvas.nativeElement;

    // Initialize SignaturePad
    this.signaturePad = new SignaturePad(canvas, {
      penColor: this.penColor,
    });
    this.signaturePad.addEventListener('endStroke', this.endStrokeHandler);

    // Set initial size after view is stable
    setTimeout(() => this.resizeCanvas(), 0);
  }

  ngOnDestroy() {
    this.signaturePad?.removeEventListener('endStroke', this.endStrokeHandler);
  }

  public clear() {
    this.signaturePad.clear();
    this.onChange(null); // Set value to null
  }

  public isEmpty(): boolean {
    return this.signaturePad?.isEmpty() ?? true;
  }

  // --- NEW: Resize Handling ---

  @HostListener('window:resize')
  public resizeCanvas() {
    if (!this.signaturePad) {
      return;
    }

    const canvas = this.signatureCanvas.nativeElement;

    // Save current signature
    const data = this.signaturePad.isEmpty() ? null : this.signaturePad.toDataURL();

    // Read the CSS-defined size and set the canvas drawing buffer
    canvas.width = canvas.offsetWidth;
    canvas.height = canvas.offsetHeight;

    // Restore signature
    if (data) {
      this.signaturePad.fromDataURL(data);
    }
  }
}
