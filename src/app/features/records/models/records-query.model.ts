import { RecordPriority, RecordStatus } from '../../../core/models/record.model';

export type SortField = 'name' | 'owner' | 'status' | 'priority' | 'amount' | 'updatedAt';
export type SortDir = 'asc' | 'desc';

export interface RecordsQuery {
  search: string;
  status: 'all' | RecordStatus;
  priority: 'all' | RecordPriority;
  sortField: SortField;
  sortDir: SortDir;
  page: number;
  pageSize: number;
}

export const DEFAULT_RECORDS_QUERY: RecordsQuery = {
  search: '',
  status: 'all',
  priority: 'all',
  sortField: 'updatedAt',
  sortDir: 'desc',
  page: 1,
  pageSize: 8,
};
