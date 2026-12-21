import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../../environments/environment';
import { OpsRecord, PagedResult, RecordPayload } from '../../../core/models/record.model';
import { RecordsQuery } from '../models/records-query.model';

@Injectable({ providedIn: 'root' })
export class RecordsService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}${environment.recordsPath}`;

  list(query: RecordsQuery): Observable<PagedResult<OpsRecord>> {
    // Fetch all and handle query client-side so the mock server and real APIs
    // with simple list endpoints both work out of the box.
    return this.http.get<OpsRecord[]>(this.baseUrl).pipe(
      map((records) => this.applyQuery(records ?? [], query)),
    );
  }

  getById(id: number): Observable<OpsRecord> {
    return this.http.get<OpsRecord>(`${this.baseUrl}/${id}`);
  }

  create(payload: RecordPayload): Observable<OpsRecord> {
    const body: Omit<OpsRecord, 'id'> = {
      ...payload,
      updatedAt: new Date().toISOString(),
    };
    return this.http.post<OpsRecord>(this.baseUrl, body);
  }

  update(id: number, payload: RecordPayload): Observable<OpsRecord> {
    const body: Omit<OpsRecord, 'id'> = {
      ...payload,
      updatedAt: new Date().toISOString(),
    };
    // PATCH is widely supported (json-server & REST APIs). Swap to PUT in environment-backed wrapper if needed.
    return this.http.patch<OpsRecord>(`${this.baseUrl}/${id}`, body);
  }

  remove(id: number): Observable<void> {
    return this.http.delete<void>(`${this.baseUrl}/${id}`);
  }

  /** Exposed for unit testing the query logic. */
  applyQuery(records: OpsRecord[], query: RecordsQuery): PagedResult<OpsRecord> {
    const search = query.search.trim().toLowerCase();

    let filtered = records.filter((r) => {
      const matchesSearch =
        !search ||
        r.name.toLowerCase().includes(search) ||
        r.owner.toLowerCase().includes(search) ||
        r.category.toLowerCase().includes(search);
      const matchesStatus = query.status === 'all' || r.status === query.status;
      const matchesPriority = query.priority === 'all' || r.priority === query.priority;
      return matchesSearch && matchesStatus && matchesPriority;
    });

    filtered = filtered.sort((a, b) => this.compare(a, b, query.sortField, query.sortDir));

    const total = filtered.length;
    const pageSize = Math.max(1, query.pageSize);
    const page = Math.max(1, query.page);
    const start = (page - 1) * pageSize;
    const items = filtered.slice(start, start + pageSize);

    return { items, total, page, pageSize };
  }

  private compare(
    a: OpsRecord,
    b: OpsRecord,
    field: RecordsQuery['sortField'],
    dir: RecordsQuery['sortDir'],
  ): number {
    const av = a[field];
    const bv = b[field];
    let result = 0;
    if (typeof av === 'number' && typeof bv === 'number') {
      result = av - bv;
    } else {
      result = String(av).localeCompare(String(bv), 'es', { sensitivity: 'base' });
    }
    return dir === 'asc' ? result : -result;
  }
}
