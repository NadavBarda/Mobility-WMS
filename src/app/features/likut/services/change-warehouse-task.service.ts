import { inject, Injectable } from '@angular/core';
import { HttpService } from 'src/app/shared/services/http.service';

@Injectable({
  providedIn: 'root',
})
export class ChangeWarehouseTaskService {
  private httpService = inject(HttpService);

  public getSubTaskList(moveNum: string) {
    return this.httpService.post('/mobil/likut/get-all-sub-for-wmove', {
      MoveNum: moveNum,
    });
  }
}
