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
