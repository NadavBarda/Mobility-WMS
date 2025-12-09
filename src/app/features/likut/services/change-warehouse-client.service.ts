import { inject, Injectable } from '@angular/core';
import { FormControl } from '@angular/forms';
import { Router } from '@angular/router';
import { BehaviorSubject, combineLatest, map, startWith } from 'rxjs';

export interface Client {
  name: string;
  id: string;
  lines: number;
}

@Injectable()
export class ChangeWarehouseClientService {
  private router = inject(Router);

  searchControl = new FormControl('');

  // Dummy data to match the image requirements
  private clients: Client[] = [
    { name: 'Client1 Name', id: 'Client1', lines: 5 },
    // Add more dummy data if needed
  ];

  private clients$ = new BehaviorSubject<Client[]>(this.clients);

  filteredClients$ = combineLatest([
    this.clients$,
    this.searchControl.valueChanges.pipe(startWith('')),
  ]).pipe(
    map(([clients, search]) => {
      if (!search) return clients;
      const lowerSearch = search.toLowerCase();
      return clients.filter(
        (c) =>
          c.name.toLowerCase().includes(lowerSearch) || c.id.toLowerCase().includes(lowerSearch)
      );
    })
  );

  constructor() {}

  goBack() {
    this.router.navigate(['home']);
  }

  clearSearch() {
    this.searchControl.setValue('');
  }

  onClientClick(client: Client) {
    console.log('Client clicked:', client);
  }

  onReceiveToWarehouse() {
    console.log('Receive to warehouse clicked');
  }
}
