import { IDataPreparer } from '../base-offline.repository';
import { AllDebts } from '@interfaces/SQL-morning-responses';

const NO_COMPANY_SYMBOL = '000';

export class DebtsPreparer implements IDataPreparer<AllDebts, any> {
  public prepare(debts: AllDebts[]): any[] {
    const idToDebtsMap = new Map<string, any>();
    for (const d of debts) {
      if (!d.DebtCustCode || !d.DebtDocNum) continue;
      const compId = d.Company || NO_COMPANY_SYMBOL;
      const docType = d.DebtDocType || 0;
      const uniqueId = `${compId}_${d.DebtCustCode}_${d.DebtDocNum}_${docType}`;

      if (!idToDebtsMap.has(uniqueId)) {
        idToDebtsMap.set(uniqueId, {
          UniqueId: uniqueId,
          DebtCustCode: d.DebtCustCode,
          Company: d.Company,
          debts: [],
        });
      }
      idToDebtsMap.get(uniqueId).debts.push(d);
    }
    return Array.from(idToDebtsMap.values());
  }
}
