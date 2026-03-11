import { MustFillEiturDict } from '@interfaces/likut';
import { LikutScanService } from '@services/likut-scan.service';
import { LikutMekabelDisplay } from './likut-task.component';

export function validateMekableEitur(payload: {
  conditionStr: string;
  isLikutMekabel: boolean;
  likutMekabelDisplayValue: LikutMekabelDisplay[];
  likutScanService: LikutScanService;
  onMissingEitur: (productNames: string) => void;
}): boolean {
  const {
    conditionStr,
    isLikutMekabel,
    likutMekabelDisplayValue,
    likutScanService,
    onMissingEitur,
  } = payload;

  if (!conditionStr) return true;
  const conditions = conditionStr.split('_');
  if (conditions.includes(MustFillEiturDict.noCheck)) return true;

  // Condition 2: Only for mekabel
  if (
    isLikutMekabel &&
    (conditions.includes(MustFillEiturDict.onlyForMekabel) ||
      conditions.includes(MustFillEiturDict.checkForAll))
  ) {
    const rowsWithoutEitur = likutMekabelDisplayValue.filter((row) => {
      if (row.likut.Eitur?.trim()) return false;

      const scans = likutScanService.getAllScansForTask(row.likut);
      if (!scans || scans.length === 0) return true;

      return scans.some((scan) => !scan.eitur?.trim());
    });

    if (rowsWithoutEitur.length) {
      const productNames = rowsWithoutEitur
        .map((row) => row.likut.ProductName || row.likut.ProductId)
        .join(', ');
      onMissingEitur(productNames);
      return false;
    }
  }

  // TODO: Implement other conditions if needed in the future (3, 4, 5)

  return true;
}
