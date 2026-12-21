import { Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-status-badge',
  standalone: true,
  template: `
    <span
      class="inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset"
      [class]="classes()"
    >
      <span class="mr-1.5 h-1.5 w-1.5 rounded-full bg-current"></span>
      {{ label() }}
    </span>
  `,
})
export class StatusBadgeComponent {
  status = input.required<string>();
  kind = input<'status' | 'priority'>('status');

  label = computed(() => {
    const map: Record<string, string> = {
      active: 'Activo',
      pending: 'Pendiente',
      inactive: 'Inactivo',
      high: 'Alta',
      medium: 'Media',
      low: 'Baja',
    };
    return map[this.status()] ?? this.status();
  });

  classes = computed(() => {
    const v = this.status();
    if (this.kind() === 'priority') {
      if (v === 'high') return 'bg-rose-50 text-rose-700 ring-rose-200';
      if (v === 'medium') return 'bg-amber-50 text-amber-700 ring-amber-200';
      return 'bg-slate-50 text-slate-600 ring-slate-200';
    }
    if (v === 'active') return 'bg-emerald-50 text-emerald-700 ring-emerald-200';
    if (v === 'pending') return 'bg-amber-50 text-amber-700 ring-amber-200';
    return 'bg-slate-100 text-slate-600 ring-slate-200';
  });
}
