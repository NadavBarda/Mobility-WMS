import { inject, Injectable } from '@angular/core';
import { ClientService } from '@services/client.service';
import { VisitClient } from 'src/app/Interfaces/SQL-reports-responses';
import { translateDateForWebISO } from 'src/app/Utility/date_functions/SQL_ISO_adapter';
import { map, Observable } from 'rxjs';

export type Active = VisitClient & {
  Client_Name: string;
  string?: any;
  ResonVisitText?: string;
  Ldt?: string;
  PicName?: string;
  UserName?: string;
};

export type ActiveWithCustomFields = Omit<Active, 'string'> & {
  string: {
    date: string;
    clientName: string;
    contactName: string;
    subject: string;
    city: string;
    handledBy: string;
    reasonOf: string;
    details: string;
    Enter: string;
    Exit: string;
  };
};

export interface ProcessedVisits {
  allClients: Active[];
  dbClients: any[]; // Adjust type if known, e.g. Client[]
  agents: { AgentID: string; UserName: string }[];
  names: { ClientID: string; Client_Name: string }[];
  dates: string[];
  hasAtLeastOneActiveWithCustomFieldsAndClientName: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class AdminactivService {
  private clientService = inject(ClientService);

  isActiveWithCustomFields(
    visit: Active | ActiveWithCustomFields
  ): visit is ActiveWithCustomFields {
    return 'string' in visit && !!visit.string && 'date' in visit.string;
  }

  processVisits(visits: Active[]): Observable<ProcessedVisits> {
    return this.clientService.getAllClientsFromDB().pipe(
      map((dbClients) => {
        const dbClientsMap = new Map(
          dbClients.map((c) => [(c as any).UniqueId || `${c.company || '000'}_${c.ClientId}`, c])
        );
        const agentsMap = new Map<string, string>();
        const datesSet = new Set<string>();
        const namesMap = new Map<string, string>();

        visits.forEach((client) => {
          const compId = client.company || '000';
          const uniqueId = `${compId}_${client.ClientID}`;
          const match = dbClientsMap.get(uniqueId);
          if (match) {
            if (match.Ldt) client.Ldt = match.Ldt;
            client.Client_Name = client.ClientName || match.Client_Name || '';
            client.ClientName = client.Client_Name;
          }

          try {
            client.string = JSON.parse(client.DATAString || '{}');
            if (client.string.Exit) {
              client.string.Exit = client.string.Exit.replace(/"/g, '');
            }
          } catch {
            client.string = {};
          }

          if (client.AgentID) agentsMap.set(client.AgentID, client.UserName);
          if (client.CreateDate) datesSet.add(client.CreateDate.toString().slice(0, 10));

          const finalName = client.ClientName || client.Client_Name || '';
          namesMap.set(client.ClientID, finalName);
        });

        const hasAtLeastOneActiveWithCustomFieldsAndClientName = visits.some(
          (c) => this.isActiveWithCustomFields(c) && c.string?.clientName
        );

        const agents = Array.from(agentsMap, ([AgentID, UserName]) => ({ AgentID, UserName }));
        const names = Array.from(namesMap, ([ClientID, Client_Name]) => ({
          ClientID,
          Client_Name,
        }));
        const dates = Array.from(datesSet).sort(
          (a, b) =>
            new Date(translateDateForWebISO(a)).getTime() -
            new Date(translateDateForWebISO(b)).getTime()
        );

        return {
          allClients: visits,
          dbClients,
          agents,
          names,
          dates,
          hasAtLeastOneActiveWithCustomFieldsAndClientName,
        };
      })
    );
  }
}
