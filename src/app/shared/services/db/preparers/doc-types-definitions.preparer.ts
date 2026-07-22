import { IDataPreparer } from '../base-offline.repository';
import { DocTypeDefinitions } from '../../../../Interfaces/SQL-morning-responses';

export class DocTypesDefinitionsPreparer
  implements IDataPreparer<DocTypeDefinitions, DocTypeDefinitions>
{
  public prepare(definitions: DocTypeDefinitions[]): DocTypeDefinitions[] {
    const preparedDefinitions: DocTypeDefinitions[] = [];
    for (const item of definitions) {
      if (item && item.DocType !== undefined && item.DocType !== null) {
        preparedDefinitions.push(item);
      }
    }
    return preparedDefinitions;
  }
}
