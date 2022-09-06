export interface OneClientInfoDebt {
    AgentId: string;
    DebtCustCode: string;
    DebtDocNum: string;
    DebtDocType: number;
    DebtDocCreateDate: Date;
    DebtDocToPayDate: Date;
    DebtDocTotal: number;
    DebtDocOpenToPay: number;
    DebtRemark: string;
    DebtColor: string;
    Company: number;
    DocTypeName: string;
    rownum?:number;
}
