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
export interface ClientGoalsDisplay {
	Cl: string;
	Cn: string;
	total: number;
	lastYearTotal: number;
	advancementPercentage: number;
	growthPercentage: number;
	currentYearGoal: number;
	previousYearGoal: number;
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
