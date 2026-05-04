import { TruckDistributionMainSQL } from '@interfaces/truck-distribution';

export const assignDriverRowFormatter = (row: any) => {
  const data = row.getData();
  if (data.Color) {
    row.getElement().style.setProperty('--row-bg-color', data.Color);
    row.getElement().style.setProperty('background-color', 'var(--row-bg-color)');
  }
};

export interface FilterCriteria {
  term: string;
  lines: string[];
  dateRange: { start: Date | null; end: Date | null };
}

export const applyAssignmentsFilters = (
  assignments: TruckDistributionMainSQL[],
  criteria: FilterCriteria
): TruckDistributionMainSQL[] => {
  let filtered = assignments;

  // Filter by Date Range
  if (criteria.dateRange.start && criteria.dateRange.end) {
    const start = criteria.dateRange.start;
    const end = criteria.dateRange.end;
    // Set end date to end of day to include assignments on that day
    const endOfDay = new Date(end);
    endOfDay.setHours(23, 59, 59, 999);

    filtered = filtered.filter((row) => {
      if (!row.PODDate) return false;
      const loadDate = new Date(row.PODDate);
      return loadDate >= start && loadDate <= endOfDay;
    });
  }

  // Filter by Delivery Lines (Haluka)
  if (criteria.lines.length > 0) {
    filtered = filtered.filter((row) =>
      row.Haluka ? criteria.lines.includes(row.Haluka.toString()) : false
    );
  }

  // Filter by Search Term
  const searchTerm = criteria.term.toLowerCase();
  if (searchTerm) {
    filtered = filtered.filter(
      (row) =>
        row.DocNum?.toString().toLowerCase().includes(searchTerm) ||
        row.ClientID?.toString().toLowerCase().includes(searchTerm)
    );
  }

  return filtered;
};
