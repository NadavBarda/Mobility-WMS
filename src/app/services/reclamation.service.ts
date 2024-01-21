import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject } from 'rxjs';
import { RallyanceReclamationNavigation, RallyanceReclamationSQLResponse, RALLYANCE_RECLAMATION_ROUTES } from '../Interfaces/reclamations';
import { StoreService } from './store.service';

@Injectable({
	providedIn: 'root',
})
export class ReclamationService {
	constructor(private _ss: StoreService, private router: Router) {}

	private readonly path = 'mobil/reclamation-rallyance';

	allTasks$ = new BehaviorSubject<RallyanceReclamationSQLResponse[]>([]);
	selectedTask$ = new BehaviorSubject<RallyanceReclamationSQLResponse | null>(null);

	getReclamationTasks() {
		return this._ss.get<RallyanceReclamationSQLResponse>(`${this.path}/for-reclamator`);
	}

	navigateToReclamatorTasks = (whereTo: typeof RALLYANCE_RECLAMATION_ROUTES[number]) => this.router.navigate(['reclamation-rallyance', whereTo]);

	resetTask = () => this.selectedTask$.next(null);
	selectNewTask = (task: RallyanceReclamationSQLResponse) => this.selectedTask$.next(task);
}
