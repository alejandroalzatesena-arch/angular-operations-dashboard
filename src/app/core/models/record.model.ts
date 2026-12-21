export type RecordStatus = 'active' | 'pending' | 'inactive';
export type RecordPriority = 'high' | 'medium' | 'low';

export interface OpsRecord {
  id: number;
  name: string;
  owner: string;
  status: RecordStatus;
  priority: RecordPriority;
  category: string;
  amount: number;
  updatedAt: string; // ISO date
}

export type RecordPayload = Omit<OpsRecord, 'id' | 'updatedAt'>;

export interface PagedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}
