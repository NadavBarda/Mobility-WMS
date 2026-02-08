import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class ClientSearchService {
  constructor() {}

  /**
   * Generic search for clients based on Name or ID.
   * Supports prefix matching for short strings and multi-word matching for longer ones.
   */
  search(clients: any[], searchValue: string): any[] {
    if (!searchValue) {
      return clients;
    }

    const value = searchValue.toLowerCase();
    const len = value.length;

    if (len <= 2) {
      return clients.filter((client) => {
        const name = (client.Client_Name || '').toString().toLowerCase();
        const id = (client.ClientId || '').toString().toLowerCase();
        return name.startsWith(value) || id.startsWith(value);
      });
    }

    const splitValue = value.split(' ');
    return clients.filter((client) => {
      const name = (client.Client_Name || '').replace(/\s/g, '').toLowerCase();
      const id = (client.ClientId || '').replace(/\s/g, '').toLowerCase();

      return splitValue.every(
        (word) => (name && name.indexOf(word) > -1) || (id && id.indexOf(word) > -1)
      );
    });
  }

  /**
   * Filter clients based on selected agents.
   * Handles both single agent query (CustAgentCode) and multi-agent assignment (agent array).
   */
  filterByAgents(
    clients: any[],
    selectedAgents: { AgentID: string; UserName: string }[],
    withSingleAgentQuery: boolean
  ): any[] {
    if (!selectedAgents || selectedAgents.length === 0) {
      return clients;
    }

    return clients.filter((client) => {
      if (withSingleAgentQuery) {
        return selectedAgents.some((ag) => ag.AgentID === client.CustAgentCode);
      } else {
        const clientAgents = client.agent || [];
        return clientAgents.some((a) => selectedAgents.find((ag) => ag.AgentID === a));
      }
    });
  }
}
