export interface ByDate{
    Client_Name: string
    AgentId: string
    company: number
    DebtCustCode: string
    yy: number
    mm: number
    tothov: number
}

export interface ByDateDisplay extends Partial<ByDate>{
    date:string;
    tothov: number;
}