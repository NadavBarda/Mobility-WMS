export interface ClientGoals {
	Cl: string;
	Cn: string;
	Yy1: number;
	Mm1: string;
	Tot: number;
	Ltot: number;
	Ahuz: number;
	cm: number;
	Yaad1: number | null;
	Yaad2: number | null;
}

interface GoalDisplayBase {
	total: number;
	lastYearTotal: number;
	advancementPercentage: number;
	growthPercentage: number;
	currentYearGoal: number;
	previousYearGoal: number;
}

export interface ClientGoalsDisplay extends GoalDisplayBase {
	Cl: string;
	Cn: string;
}

export interface ClientGoalsYearly {
	ag: string;
	cl: string;
	Yy1: number;
	cm: number;
	Mm1: string;
	cn: string;
	Tot: number;
	Ltot: number;
	ahuz: number;
	Yaad1: number;
	Yaad2?: number;
}

export interface GroupGoals {
	AgentId: string;
	Yy: number;
	Mm: string;
	GroupId: string;
	GYaad: number;
	GYaad2: number;
	Tot: number;
	Ltot: number;
	GroupName: string;
	AgentName: string;
}

export interface GroupGoalsDisplay extends GoalDisplayBase {
	AgentId: string;
	AgentName: string;
	GroupId: string;
	GroupName: string;
}

/*
SELECT [AgentId]
      ,[Yy]
      ,[Mm]
      ,[GroupId]
      ,[GYaad]
      ,[GYaad2]
      ,[Tot]
      ,[Ltot]
      ,[GroupName]
      ,[AgentName]
  FROM [dbo].[GroupYaad]

*/

export interface GroupGoalsWithQuantity {
	AgentId: string;
	Yy: number;
	Mm: number;
	GroupId: string;
	GYaad: number;
	GYaad2: number;
	Tot: number;
	Ltot: number;
	GroupName: string;
	AgentName: string;
	QTot: number;
	QLtot: number;
	QYaad: number;
	Qyaad2: number;
}
