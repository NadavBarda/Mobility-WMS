import { Pipe, PipeTransform } from '@angular/core';

@Pipe({
  name: 'getNewReceiptScreenTitle'
})
export class GetNewReceiptScreenTitlePipe implements PipeTransform {

  transform(mainScreen: boolean, clientName: string, isEdittingReceipt: boolean): string {
    if (mainScreen){
      return 'בצע קבלה - ' + clientName
    }

    if (!isEdittingReceipt){
     return "המחאה חדשה"
    }

    return "עריכת המחאה";
    // {{mainScreen ? 'בצע קבלה - ' + OneClientInfo.Client_Name : 'המחאה חדשה'}}

  }

}
