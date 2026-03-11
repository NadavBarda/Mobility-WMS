import { inject, Injectable } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { RecordsetResponse } from '@interfaces/recordset-response';
import { firstValueFrom, ReplaySubject } from 'rxjs';
import { HttpService } from 'src/app/shared/services/http.service';

export interface LikutExtra {
  EName: string;
  HebName: string;
  MustFill: 0 | 1;
  sug: 'likut' | 'mekabel';
}

@Injectable({ providedIn: 'root' })
export class LikutFinishService {
  private readonly http = inject(HttpService);

  private readonly extrasSource = new ReplaySubject<LikutExtra[]>(1);
  public readonly extras$ = this.extrasSource.asObservable();

  public async initExtras(form: FormGroup): Promise<void> {
    try {
      const { recordset } = await firstValueFrom(
        this.http.get<RecordsetResponse<LikutExtra>>('/mobil/likut/get-likut-extras')
      );

      recordset.forEach((extra) => this.registerFormControl(form, extra));
      this.extrasSource.next(recordset);
    } catch (error) {
      console.error('Failed to load Likut Extras', error);
    }
  }

  private registerFormControl(form: FormGroup, extra: LikutExtra): void {
    const validators = extra.MustFill ? [Validators.required] : [];
    form.addControl(extra.EName, new FormControl('', validators));
  }
}
