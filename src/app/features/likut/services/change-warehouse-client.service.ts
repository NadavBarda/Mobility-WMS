import { inject, Injectable } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import {
  WarehouseClient,
  WarehouseClientResponse,
} from '@interfaces/likut/change-warehouse-client';
import { SideBarItem } from '@interfaces/side-bar';
import { BehaviorSubject, combineLatest, map, startWith } from 'rxjs';
import { HttpService } from 'src/app/shared/services/http.service';
import { LikutService } from 'src/app/services/likut.service';

@Injectable()
export class ChangeWarehouseClientService {
  private router = inject(Router);
  private httpService = inject(HttpService);
  private likutService = inject(LikutService);

  public sidebarItems: SideBarItem[] = [
    {
      name: 'home',
      action: () => this.goBack(),
    },
  ];

  searchControl = new FormControl('');

  private clients$ = new BehaviorSubject<WarehouseClient[]>([]);

  public fetchClient() {
    this.httpService
      .get<WarehouseClientResponse>('/mobil/likut/get-all-for-wmove')
      .subscribe((res) => {
        this.clients$.next(res.recordset);
      });
  }

  filteredClients$ = combineLatest([
    this.clients$,
    this.searchControl.valueChanges.pipe(startWith('')),
  ]).pipe(
    map(([clients, search]) => {
      if (!search) return clients;
      const lowerSearch = search.toLowerCase();
      return clients.filter((c) => c.WarehouseID.toLowerCase().includes(lowerSearch));
    })
  );

  constructor() {}

  goBack() {
    this.router.navigate(['home']);
  }

  clearSearch() {
    this.searchControl.setValue('');
  }

  onClientClick(client: WarehouseClient) {
    this.likutService.updateOpenMekabelTaskWithWarehouseOnly({
      warehouse: {
        WarehouseId: client.WarehouseID,
        WarehouseName: client.WarehouseID,
      },
    });
    this.router.navigate(['/likut/tasks/warehouse', client.MoveNum]);
  }
}
