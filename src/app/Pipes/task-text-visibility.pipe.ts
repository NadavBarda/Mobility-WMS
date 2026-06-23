import { Pipe, PipeTransform } from '@angular/core';
import { LikutKabalaStatus, LikutStatus } from '../Interfaces/likut';
import { TruckModeStatuses } from '../Interfaces/truck-loading';
import { AdminTypes } from '../Interfaces/users';
import { LIKUT_ADMIN_TYPES } from '../services/likut.service';
import { TRUCK_LOADING_AND_DISTRIBUTION_ADMIN_TYPES } from '../services/truck-loading.service';

@Pipe({
  name: 'taskTextVisibility',
})
export class TaskTextVisibilityPipe implements PipeTransform {
  transform(
    taskStatus: TruckModeStatuses | LikutStatus | LikutKabalaStatus | null | undefined,
    agentAdminType:
      | typeof LIKUT_ADMIN_TYPES[number]
      | typeof TRUCK_LOADING_AND_DISTRIBUTION_ADMIN_TYPES[number]
      | AdminTypes
      | null
  ): boolean {
    const statusStr =
      taskStatus !== null && taskStatus !== undefined ? String(taskStatus) : taskStatus;
    const role = agentAdminType ? agentAdminType.toLowerCase() : '';

    switch (role) {
      case 'mekabel':
        return statusStr === '1' || statusStr === '2' || statusStr === '5';
      case 'melaket':
      case 'melaketm':
      case 'melaketa':
      case 'melaketf':
        return statusStr === '2' || statusStr === '6';
      case 'checker':
      case 'checkerm':
        return statusStr === '3' || statusStr === '4' || statusStr === '6';
      case 'loadingmanager':
      case 'maamis':
      case 'nahag':
      case 'nahagmaamis':
      case 'podmanager':
        return statusStr === '1' || statusStr === '3';
      case 'likutmanager':
        return statusStr === '5' || statusStr === '4' || statusStr === '3' || statusStr === '2';

      default:
        return false;
    }
  }
}
