import { IDataPreparer } from '../base-offline.repository';

export class DocTypesPreparer implements IDataPreparer<any, any> {
  public prepare(docTypes: any[]): any[] {
    console.log(docTypes);

    const preparedDocTypes: any[] = [];
    for (const d of docTypes) {
      if (d.DocType === undefined || !d.ClientID) continue;
      // Unique key for doc types includes Company, ClientID, and DocType
      const uniqueId = `${d.Company}_${d.ClientID}_${d.DocType}`;
      d.UniqueId = uniqueId;
      preparedDocTypes.push(d);
    }
    return preparedDocTypes;
  }
}
