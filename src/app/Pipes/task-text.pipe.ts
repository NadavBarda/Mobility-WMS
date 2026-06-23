import { Pipe, PipeTransform } from '@angular/core';
import { SubAppModes } from '../components/likut-clients/likut-clients.component';
import { LikutKabalaStatus, LikutStatus } from '../Interfaces/likut';
import { LikutService } from '../services/likut.service';
import { TruckDistributionService } from '../services/truck-distribution.service';

@Pipe({
  name: 'taskText',
})
export class TaskTextPipe implements PipeTransform {
  constructor(private _likut: LikutService, private _truckDistribution: TruckDistributionService) {}
  truckDistStatus = this._truckDistribution.taskLineMAINStatus;
  transform(
    value: LikutStatus | LikutKabalaStatus,
    type: SubAppModes,
    isLockedOrderForDistribution?: boolean
  ): string {
    const statusStr = value !== null && value !== undefined ? String(value) : value;

    if (type === 'truck-distribution') {
      if (isLockedOrderForDistribution) {
        return 'שמור';
      }
      switch (statusStr) {
        case this.truckDistStatus.awaitingAssignment:
          return 'ממתין לשיוך';
        case this.truckDistStatus.done:
          return 'בוצע';
        case this.truckDistStatus.approved:
          return 'אושר';
        case this.truckDistStatus.cancelled:
          return 'בוטל';
        default:
          break;
      }
    }
    if (type === 'truck-loading') {
      switch (statusStr) {
        case '0':
          return 'ממתין לשיוך';
        case '1':
          return 'הועמס';
        case '2':
          return 'אושר';
        case '3':
          return 'בוטל';

        default:
          break;
      }
    }
    if (type === 'likut') {
      switch (statusStr) {
        case '0':
          return 'ממתין לשיוך';
        case '1':
          return 'ממתין לליקוט';
        case '2':
          return 'לוקט';
        case '3':
          return 'אושר';
        case '4':
          return 'טופל';
        case '5':
          return 'הופק';
        case '6':
          return 'בוטל';

        default:
          break;
      }
    }

    if (this._likut.isMekabel) {
      switch (statusStr) {
        case '0':
          return 'ממתין לאישור';
        case '1':
          return 'ממתין לקבלה';
        case '2':
          return 'התקבל';
        case '5':
          return 'נקלט';
        case '6':
          return 'בוטל';

        default:
          return 'ממתין לשיוך';
      }
    }

    switch (statusStr) {
      case '0':
        return 'ממתין לשיוך';
      case '1':
        return 'ממתין לליקוט';
      case '2':
        return 'לוקט';
      case '3':
        return 'אושר';
      case '4':
        return 'טופל';
      case '5':
        return 'הופק';
      case '6':
        return 'בוטל';

      default:
        return '';
    }
  }
}
