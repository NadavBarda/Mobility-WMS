import { LikutMainSQL, LikutPath } from 'src/app/Interfaces/likut';
import { TruckDistributionMainSQL, TruckDistributionPath } from 'src/app/Interfaces/truck-distribution';
import { TruckLoadingMainSQL, TruckLoadingPath } from 'src/app/Interfaces/truck-loading';
import { translateDateForWebISO } from 'src/app/Utility/functions';

export const TEUDA_GROUP_A = [1, 4];
export const TEUDA_GROUP_B = [3, 5];

export function generateTaskIdentifier(
	input: { mode: TruckDistributionPath; task: TruckDistributionMainSQL } | { mode: TruckLoadingPath; task: TruckLoadingMainSQL } | { mode: LikutPath; task: LikutMainSQL },
): string {
	if (input.mode === 'truck-distribution') {
		const { task } = input;
		return `${task.ClientID},${task.PODStatus}${task.Address || ''}${task.City || ''}${translateDateForWebISO(task.PODDate).toISOString() || ''}${task.AssignTo}`;
	}
	if (input.mode === 'truck-loading') {
		const { task } = input;
		return `${task.ClientID},${task.LoadingStatus}${task.Address || ''}${task.City || ''}${translateDateForWebISO(task.LoadDate).toISOString() || ''}${task.AssignTo}`;
	}
	if (input.mode === 'likut') {
		const { task } = input;
		return `${task.Client_Id},${task.LikutStatus}${task.Address || ''}${task.City || ''}`;
	}
	return '';
}

export function getTaskIdentifier(
	options: { mode: TruckDistributionPath; task: TruckDistributionMainSQL } | { mode: TruckLoadingPath; task: TruckLoadingMainSQL } | { mode: LikutPath; task: LikutMainSQL },
): string {
	const { mode, task } = options;
	let identifier = '';
	let usingTeudaTypeSeparator = '';
	if (task.TeudaType && mode !== 'likut') {
		if (TEUDA_GROUP_B.includes(task.TeudaType)) {
			usingTeudaTypeSeparator = 'groupB';
		}
	}

	switch (mode) {
		case 'truck-distribution':
			identifier = `${generateTaskIdentifier({ mode, task })}${usingTeudaTypeSeparator}`;
			break;
		case 'truck-loading':
			identifier = `${generateTaskIdentifier({ mode, task })}${usingTeudaTypeSeparator}`;
			break;
		case 'likut':
			identifier = `${generateTaskIdentifier({ mode, task })}${usingTeudaTypeSeparator}`;
			break;

		default:
			break;
	}

	return identifier;
}
