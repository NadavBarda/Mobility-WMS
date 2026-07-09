export interface PodToAgentResult {
  docnum: string;
  ClientID: string;
  ClientName: string;
  TeudaType: number;
  DocTypeName: string;
  city: string;
  Address: string;
  PODDate: string;
  UserName: string;
  AgentCodeID: string;
  PODStatus: '0' | '1';
}
