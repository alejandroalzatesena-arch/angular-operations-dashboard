import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe, DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RecordsService } from './services/records.service';
import { OpsRecord, RecordPayload } from '../../core/models/record.model';
import { DEFAULT_RECORDS_QUERY, RecordsQuery, SortField } from './models/records-query.model';
import { StatusBadgeComponent } from '../../shared/components/status-badge/status-badge.component';
import { ConfirmDialogComponent } from '../../shared/components/confirm-dialog/confirm-dialog.component';
import { RecordFormComponent } from './components/record-form/record-form.component';
import { NotificationService } from '../../core/services/notification.service';

@Component({
  selector: 'app-records-page',
  standalone: true,
  imports: [
    FormsModule,
    DatePipe,
    DecimalPipe,
    StatusBadgeComponent,
    ConfirmDialogComponent,
    RecordFormComponent,
  ],
  template: `
    <div class="space-y-5">
      <!-- Page header -->
      <div class="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p class="text-sm font-medium text-teal-700">Operaciones</p>
          <h1 class="mt-1 text-2xl font-bold tracking-tight text-slate-900">Registros</h1>
          <p class="mt-1 text-sm text-slate-600">Administra y monitorea los registros operativos del equipo.</p>
        </div>
        <div class="flex items-center gap-3">
          <button
            type="button"
            (click)="exportCsv()"
            class="inline-flex items-center justify-center rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <span class="mr-2" aria-hidden="true">↓</span> Exportar CSV
          </button>
          <button
            type="button"
            (click)="openCreate()"
            class="inline-flex items-center justify-center rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
          >
            <span class="mr-2 text-base leading-none" aria-hidden="true">+</span> Nuevo registro
          </button>
        </div>
      </div>

      <!-- Filters -->
      <div class="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div class="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
          <div class="xl:col-span-2">
            <label for="search" class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Búsqueda</label>
            <div class="relative">
              <span class="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">⌕</span>
              <input
                id="search"
                type="text"
                [ngModel]="query().search"
                (ngModelChange)="onSearchChange($event)"
                placeholder="Buscar por nombre, responsable o categoría..."
                class="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
              />
            </div>
          </div>

          <div>
            <label for="statusFilter" class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Estado</label>
            <select
              id="statusFilter"
              [ngModel]="query().status"
              (ngModelChange)="onFilterChange('status', $event)"
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            >
              <option value="all">Todos</option>
              <option value="active">Activo</option>
              <option value="pending">Pendiente</option>
              <option value="inactive">Inactivo</option>
            </select>
          </div>

          <div>
            <label for="priorityFilter" class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Prioridad</label>
            <select
              id="priorityFilter"
              [ngModel]="query().priority"
              (ngModelChange)="onFilterChange('priority', $event)"
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            >
              <option value="all">Todas</option>
              <option value="high">Alta</option>
              <option value="medium">Media</option>
              <option value="low">Baja</option>
            </select>
          </div>

          <div>
            <label for="pageSize" class="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-500">Por página</label>
            <select
              id="pageSize"
              [ngModel]="query().pageSize"
              (ngModelChange)="onPageSizeChange($event)"
              class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
            >
              <option [ngValue]="5">5</option>
              <option [ngValue]="8">8</option>
              <option [ngValue]="10">10</option>
              <option [ngValue]="15">15</option>
            </select>
          </div>
        </div>

        <div class="mt-4 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
          <p class="text-sm text-slate-600">
            <span class="font-semibold text-slate-900">{{ total() }}</span>
            {{ total() === 1 ? 'resultado' : 'resultados' }}
            @if (hasActiveFilters()) {
              <span class="text-slate-400">·</span>
              <button type="button" class="font-medium text-teal-700 hover:text-teal-800" (click)="clearFilters()">
                Limpiar filtros
              </button>
            }
          </p>
          <div class="flex items-center gap-2 text-xs text-slate-500">
            <span class="inline-block h-2 w-2 rounded-full bg-emerald-500"></span>
            Datos sincronizados con la API configurada
          </div>
        </div>
      </div>

      <!-- Table / states -->
      <div class="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        @if (loading()) {
          <div class="p-4" aria-label="Cargando registros">
            <div class="overflow-x-auto">
              <table class="min-w-full">
                <thead>
                  <tr class="border-b border-slate-200 text-left text-xs font-semibold uppercase tracking-wide text-slate-500">
                    <th class="px-4 py-3">Nombre</th>
                    <th class="px-4 py-3">Responsable</th>
                    <th class="px-4 py-3">Estado</th>
                    <th class="px-4 py-3">Prioridad</th>
                    <th class="px-4 py-3">Categoría</th>
                    <th class="px-4 py-3">Monto</th>
                    <th class="px-4 py-3">Actualizado</th>
                    <th class="px-4 py-3 text-right">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  @for (i of skeletonRows; track i) {
                    <tr class="border-b border-slate-100">
                      @for (j of skeletonCols; track j) {
                        <td class="px-4 py-4">
                          <div class="h-4 animate-pulse rounded bg-slate-200" [style.width.%]="60 + (j * 7) % 30"></div>
                        </td>
                      }
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          </div>
        } @else if (error()) {
          <div class="px-6 py-16 text-center">
            <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-100 text-rose-700">!</div>
            <h3 class="mt-4 text-base font-semibold text-slate-900">No se pudieron cargar los registros</h3>
            <p class="mx-auto mt-2 max-w-md text-sm text-slate-600">{{ error() }}</p>
            <button
              type="button"
              (click)="loadRecords()"
              class="mt-6 inline-flex items-center rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800"
            >
              Reintentar
            </button>
          </div>
        } @else if (records().length === 0) {
          <div class="px-6 py-16 text-center">
            <div class="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">▢</div>
            <h3 class="mt-4 text-base font-semibold text-slate-900">No hay registros para mostrar</h3>
            <p class="mx-auto mt-2 max-w-md text-sm text-slate-600">
              {{ hasActiveFilters() ? 'Prueba ajustando la búsqueda o los filtros.' : 'Crea el primer registro para comenzar a operar.' }}
            </p>
            <div class="mt-6 flex justify-center gap-3">
              @if (hasActiveFilters()) {
                <button type="button" (click)="clearFilters()" class="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50">
                  Limpiar filtros
                </button>
              }
              <button type="button" (click)="openCreate()" class="rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800">
                Nuevo registro
              </button>
            </div>
          </div>
        } @else {
          <div class="overflow-x-auto">
            <table class="min-w-full text-left">
              <thead>
                <tr class="border-b border-slate-200 bg-slate-50/70 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th class="px-4 py-3">
                    <button type="button" class="inline-flex items-center gap-1 hover:text-slate-800" (click)="sortBy('name')">
                      Nombre <span class="text-[10px]">{{ sortIcon('name') }}</span>
                    </button>
                  </th>
                  <th class="px-4 py-3">
                    <button type="button" class="inline-flex items-center gap-1 hover:text-slate-800" (click)="sortBy('owner')">
                      Responsable <span class="text-[10px]">{{ sortIcon('owner') }}</span>
                    </button>
                  </th>
                  <th class="px-4 py-3">
                    <button type="button" class="inline-flex items-center gap-1 hover:text-slate-800" (click)="sortBy('status')">
                      Estado <span class="text-[10px]">{{ sortIcon('status') }}</span>
                    </button>
                  </th>
                  <th class="px-4 py-3">
                    <button type="button" class="inline-flex items-center gap-1 hover:text-slate-800" (click)="sortBy('priority')">
                      Prioridad <span class="text-[10px]">{{ sortIcon('priority') }}</span>
                    </button>
                  </th>
                  <th class="px-4 py-3">Categoría</th>
                  <th class="px-4 py-3">
                    <button type="button" class="inline-flex items-center gap-1 hover:text-slate-800" (click)="sortBy('amount')">
                      Monto <span class="text-[10px]">{{ sortIcon('amount') }}</span>
                    </button>
                  </th>
                  <th class="px-4 py-3">
                    <button type="button" class="inline-flex items-center gap-1 hover:text-slate-800" (click)="sortBy('updatedAt')">
                      Actualizado <span class="text-[10px]">{{ sortIcon('updatedAt') }}</span>
                    </button>
                  </th>
                  <th class="px-4 py-3 text-right">Acciones</th>
                </tr>
              </thead>
              <tbody class="divide-y divide-slate-100">
                @for (record of records(); track record.id) {
                  <tr class="hover:bg-slate-50/70">
                    <td class="px-4 py-3">
                      <div>
                        <p class="text-sm font-medium text-slate-900">{{ record.name }}</p>
                        <p class="mt-0.5 text-xs text-slate-500">ID #{{ record.id }}</p>
                      </div>
                    </td>
                    <td class="px-4 py-3 text-sm text-slate-700">{{ record.owner }}</td>
                    <td class="px-4 py-3"><app-status-badge [status]="record.status" kind="status" /></td>
                    <td class="px-4 py-3"><app-status-badge [status]="record.priority" kind="priority" /></td>
                    <td class="px-4 py-3 text-sm text-slate-700">{{ record.category }}</td>
                    <td class="px-4 py-3 text-sm font-medium text-slate-800">$ {{ record.amount | number:'1.2-2' }}</td>
                    <td class="px-4 py-3 text-sm text-slate-600">{{ record.updatedAt | date:'dd/MM/yyyy HH:mm' }}</td>
                    <td class="px-4 py-3">
                      <div class="flex justify-end gap-2">
                        <button
                          type="button"
                          class="rounded-md border border-slate-300 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
                          (click)="openEdit(record)"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          class="rounded-md border border-rose-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                          (click)="confirmDelete(record)"
                        >
                          Eliminar
                        </button>
                      </div>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>

          <!-- Pagination -->
          <div class="flex flex-col gap-3 border-t border-slate-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
            <p class="text-sm text-slate-600">
              Mostrando
              <span class="font-medium text-slate-900">{{ rangeStart() }}-{{ rangeEnd() }}</span>
              de
              <span class="font-medium text-slate-900">{{ total() }}</span>
            </p>
            <div class="flex items-center gap-2">
              <button
                type="button"
                class="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                (click)="goToPage(query().page - 1)"
                [disabled]="query().page <= 1"
              >
                Anterior
              </button>
              <span class="min-w-[90px] text-center text-sm text-slate-600">
                Página {{ query().page }} de {{ totalPages() }}
              </span>
              <button
                type="button"
                class="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                (click)="goToPage(query().page + 1)"
                [disabled]="query().page >= totalPages()"
              >
                Siguiente
              </button>
            </div>
          </div>
        }
      </div>
    </div>

    <app-record-form
      [open]="formOpen()"
      [record]="editingRecord()"
      [saving]="saving()"
      (saved)="saveRecord($event)"
      (cancelled)="closeForm()"
    />

    <app-confirm-dialog
      [open]="!!recordToDelete()"
      title="Eliminar registro"
      [message]="deleteMessage()"
      confirmLabel="Eliminar"
      (confirmed)="deleteRecord()"
      (cancelled)="recordToDelete.set(null)"
    />
  `,
})
export class RecordsPageComponent implements OnInit {
  private readonly recordsService = inject(RecordsService);
  private readonly notify = inject(NotificationService);

  readonly loading = signal(true);
  readonly error = signal<string | null>(null);
  readonly records = signal<OpsRecord[]>([]);
  readonly total = signal(0);
  readonly query = signal<RecordsQuery>({ ...DEFAULT_RECORDS_QUERY });

  readonly formOpen = signal(false);
  readonly editingRecord = signal<OpsRecord | null>(null);
  readonly saving = signal(false);
  readonly recordToDelete = signal<OpsRecord | null>(null);

  readonly skeletonRows = [1, 2, 3, 4, 5, 6];
  readonly skeletonCols = [1, 2, 3, 4, 5, 6, 7, 8];

  readonly totalPages = computed(() => Math.max(1, Math.ceil(this.total() / this.query().pageSize)));
  readonly rangeStart = computed(() => {
    if (this.total() === 0) return 0;
    return (this.query().page - 1) * this.query().pageSize + 1;
  });
  readonly rangeEnd = computed(() => Math.min(this.query().page * this.query().pageSize, this.total()));

  readonly deleteMessage = computed(() => {
    const r = this.recordToDelete();
    return r
      ? `¿Seguro que deseas eliminar "${r.name}"? Esta acción no se puede deshacer.`
      : '¿Seguro que deseas eliminar este registro?';
  });

  ngOnInit(): void {
    this.loadRecords();
  }

  loadRecords(): void {
    this.loading.set(true);
    this.error.set(null);

    this.recordsService.list(this.query()).subscribe({
      next: (result) => {
        this.records.set(result.items);
        this.total.set(result.total);
        this.loading.set(false);
      },
      error: () => {
        this.error.set('Ocurrió un problema al consultar la API. Revisa la conexión o la configuración del entorno e inténtalo de nuevo.');
        this.loading.set(false);
      },
    });
  }

  onSearchChange(value: string): void {
    this.query.update((q) => ({ ...q, search: value, page: 1 }));
    this.loadRecords();
  }

  onFilterChange(key: 'status' | 'priority', value: string): void {
    this.query.update((q) => ({ ...q, [key]: value, page: 1 }));
    this.loadRecords();
  }

  onPageSizeChange(value: number): void {
    const pageSize = Number(value) || DEFAULT_RECORDS_QUERY.pageSize;
    this.query.update((q) => ({ ...q, pageSize, page: 1 }));
    this.loadRecords();
  }

  sortBy(field: SortField): void {
    this.query.update((q) => {
      const isSame = q.sortField === field;
      const sortDir = isSame && q.sortDir === 'asc' ? 'desc' : 'asc';
      return { ...q, sortField: field, sortDir, page: 1 };
    });
    this.loadRecords();
  }

  sortIcon(field: SortField): string {
    const q = this.query();
    if (q.sortField !== field) return '↕';
    return q.sortDir === 'asc' ? '↑' : '↓';
  }

  goToPage(page: number): void {
    const safe = Math.min(Math.max(1, page), this.totalPages());
    if (safe === this.query().page) return;
    this.query.update((q) => ({ ...q, page: safe }));
    this.loadRecords();
  }

  hasActiveFilters(): boolean {
    const q = this.query();
    return !!q.search.trim() || q.status !== 'all' || q.priority !== 'all';
  }

  clearFilters(): void {
    this.query.update((q) => ({
      ...q,
      search: '',
      status: 'all',
      priority: 'all',
      page: 1,
    }));
    this.loadRecords();
  }

  openCreate(): void {
    this.editingRecord.set(null);
    this.formOpen.set(true);
  }

  openEdit(record: OpsRecord): void {
    this.editingRecord.set(record);
    this.formOpen.set(true);
  }

  closeForm(): void {
    if (this.saving()) return;
    this.formOpen.set(false);
    this.editingRecord.set(null);
  }

  saveRecord(payload: RecordPayload): void {
    this.saving.set(true);
    const current = this.editingRecord();
    const request = current
      ? this.recordsService.update(current.id, payload)
      : this.recordsService.create(payload);

    request.subscribe({
      next: () => {
        this.saving.set(false);
        this.formOpen.set(false);
        this.editingRecord.set(null);
        this.notify.success(current ? 'Registro actualizado correctamente.' : 'Registro creado correctamente.');
        this.loadRecords();
      },
      error: () => {
        this.saving.set(false);
        this.notify.error('No se pudo guardar el registro. Intenta nuevamente.');
      },
    });
  }

  confirmDelete(record: OpsRecord): void {
    this.recordToDelete.set(record);
  }

  deleteRecord(): void {
    const record = this.recordToDelete();
    if (!record) return;
    this.recordsService.remove(record.id).subscribe({
      next: () => {
        this.notify.success('Registro eliminado.');
        this.recordToDelete.set(null);
        // If we deleted the last item on the page, go back one page when possible.
        const q = this.query();
        const isLastOnPage = this.records().length === 1 && q.page > 1;
        if (isLastOnPage) {
          this.query.update((curr) => ({ ...curr, page: curr.page - 1 }));
        }
        this.loadRecords();
      },
      error: () => {
        this.notify.error('No se pudo eliminar el registro.');
        this.recordToDelete.set(null);
      },
    });
  }

  exportCsv(): void {
    // Export the currently filtered/sorted dataset (all pages) for usefulness.
    const q = { ...this.query(), page: 1, pageSize: 100000 };
    this.recordsService.list(q).subscribe({
      next: (result) => {
        const rows = result.items;
        if (rows.length === 0) {
          this.notify.info('No hay datos para exportar con los filtros actuales.');
          return;
        }
        const header = ['ID', 'Nombre', 'Responsable', 'Estado', 'Prioridad', 'Categoría', 'Monto', 'Actualizado'];
        const lines = rows.map((r) => [
          r.id,
          r.name,
          r.owner,
          this.statusLabel(r.status),
          this.priorityLabel(r.priority),
          r.category,
          r.amount,
          r.updatedAt,
        ]);
        const csv = [header, ...lines]
          .map((line) => line.map((value) => this.escapeCsv(String(value ?? ''))).join(','))
          .join('\r\n');

        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `registros-ops-${this.dateStamp()}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        this.notify.success('CSV exportado correctamente.');
      },
      error: () => {
        this.notify.error('No se pudo exportar el CSV.');
      },
    });
  }

  private escapeCsv(value: string): string {
    if (/[",\n\r]/.test(value)) {
      return `"${value.replace(/"/g, '""')}"`;
    }
    return value;
  }

  private dateStamp(): string {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}`;
  }

  private statusLabel(status: string): string {
    return ({ active: 'Activo', pending: 'Pendiente', inactive: 'Inactivo' } as Record<string, string>)[status] ?? status;
  }

  private priorityLabel(priority: string): string {
    return ({ high: 'Alta', medium: 'Media', low: 'Baja' } as Record<string, string>)[priority] ?? priority;
  }
}
