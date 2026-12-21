import { Component, effect, input, output } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { OpsRecord, RecordPayload, RecordPriority, RecordStatus } from '../../../../core/models/record.model';

type RecordFormGroup = FormGroup<{
  name: FormControl<string>;
  owner: FormControl<string>;
  status: FormControl<RecordStatus>;
  priority: FormControl<RecordPriority>;
  category: FormControl<string>;
  amount: FormControl<number>;
}>;

@Component({
  selector: 'app-record-form',
  standalone: true,
  imports: [ReactiveFormsModule, DatePipe],
  template: `
    @if (open()) {
      <div class="fixed inset-0 z-40 flex justify-end" role="dialog" aria-modal="true" aria-label="Formulario de registro">
        <div class="absolute inset-0 bg-slate-900/40" (click)="onCancel()" aria-hidden="true"></div>

        <div class="relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl ring-1 ring-slate-200">
          <div class="flex items-start justify-between border-b border-slate-200 px-5 py-4 sm:px-6">
            <div>
              <p class="text-xs font-semibold uppercase tracking-wider text-teal-700">
                {{ record() ? 'Edición' : 'Nuevo registro' }}
              </p>
              <h2 class="mt-1 text-lg font-semibold text-slate-900">
                {{ record() ? 'Editar registro' : 'Crear registro' }}
              </h2>
              <p class="mt-1 text-sm text-slate-500">Completa los campos para guardar la información operativa.</p>
            </div>
            <button
              type="button"
              class="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-700"
              (click)="onCancel()"
              aria-label="Cerrar panel"
            >
              ✕
            </button>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()" class="flex min-h-0 flex-1 flex-col">
            <div class="flex-1 space-y-5 overflow-y-auto px-5 py-5 sm:px-6">
              <div>
                <label for="name" class="mb-1.5 block text-sm font-medium text-slate-700">Nombre <span class="text-rose-500">*</span></label>
                <input
                  id="name"
                  type="text"
                  formControlName="name"
                  class="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  [class.border-rose-300]="invalid('name')"
                  [class.border-slate-300]="!invalid('name')"
                  placeholder="Ej. Servidor principal"
                />
                @if (invalid('name')) {
                  <p class="mt-1.5 text-xs text-rose-600">
                    @if (form.controls.name.hasError('required')) { El nombre es obligatorio. }
                    @else { Debe tener al menos 3 caracteres. }
                  </p>
                }
              </div>

              <div class="grid gap-5 sm:grid-cols-2">
                <div>
                  <label for="owner" class="mb-1.5 block text-sm font-medium text-slate-700">Responsable <span class="text-rose-500">*</span></label>
                  <input
                    id="owner"
                    type="text"
                    formControlName="owner"
                    class="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                    [class.border-rose-300]="invalid('owner')"
                    [class.border-slate-300]="!invalid('owner')"
                    placeholder="Nombre del responsable"
                  />
                  @if (invalid('owner')) {
                    <p class="mt-1.5 text-xs text-rose-600">El responsable es obligatorio.</p>
                  }
                </div>

                <div>
                  <label for="category" class="mb-1.5 block text-sm font-medium text-slate-700">Categoría <span class="text-rose-500">*</span></label>
                  <input
                    id="category"
                    type="text"
                    formControlName="category"
                    class="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                    [class.border-rose-300]="invalid('category')"
                    [class.border-slate-300]="!invalid('category')"
                    placeholder="Ej. Infraestructura"
                  />
                  @if (invalid('category')) {
                    <p class="mt-1.5 text-xs text-rose-600">La categoría es obligatoria.</p>
                  }
                </div>
              </div>

              <div class="grid gap-5 sm:grid-cols-2">
                <div>
                  <label for="status" class="mb-1.5 block text-sm font-medium text-slate-700">Estado</label>
                  <select
                    id="status"
                    formControlName="status"
                    class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  >
                    <option value="active">Activo</option>
                    <option value="pending">Pendiente</option>
                    <option value="inactive">Inactivo</option>
                  </select>
                </div>

                <div>
                  <label for="priority" class="mb-1.5 block text-sm font-medium text-slate-700">Prioridad</label>
                  <select
                    id="priority"
                    formControlName="priority"
                    class="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  >
                    <option value="high">Alta</option>
                    <option value="medium">Media</option>
                    <option value="low">Baja</option>
                  </select>
                </div>
              </div>

              <div>
                <label for="amount" class="mb-1.5 block text-sm font-medium text-slate-700">Monto (USD) <span class="text-rose-500">*</span></label>
                <input
                  id="amount"
                  type="number"
                  min="0"
                  step="0.01"
                  formControlName="amount"
                  class="w-full rounded-lg border px-3 py-2.5 text-sm outline-none focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  [class.border-rose-300]="invalid('amount')"
                  [class.border-slate-300]="!invalid('amount')"
                  placeholder="0.00"
                />
                @if (invalid('amount')) {
                  <p class="mt-1.5 text-xs text-rose-600">
                    @if (form.controls.amount.hasError('required')) { El monto es obligatorio. }
                    @else { El monto debe ser mayor o igual a 0. }
                  </p>
                }
              </div>

              @if (record()) {
                <div class="rounded-lg border border-slate-200 bg-slate-50 px-4 py-3 text-xs text-slate-600">
                  <p><span class="font-medium text-slate-700">ID:</span> {{ record()!.id }}</p>
                  <p class="mt-1"><span class="font-medium text-slate-700">Última actualización:</span> {{ record()!.updatedAt | date:'dd/MM/yyyy HH:mm' }}</p>
                </div>
              }
            </div>

            <div class="flex flex-col-reverse gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
              <button
                type="button"
                class="rounded-lg border border-slate-300 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                (click)="onCancel()"
                [disabled]="saving()"
              >
                Cancelar
              </button>
              <button
                type="submit"
                class="inline-flex items-center justify-center rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-70"
                [disabled]="saving()"
              >
                @if (saving()) {
                  <span class="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>
                  Guardando...
                } @else {
                  {{ record() ? 'Guardar cambios' : 'Crear registro' }}
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    }
  `,
})
export class RecordFormComponent {
  open = input(false);
  record = input<OpsRecord | null>(null);
  saving = input(false);

  saved = output<RecordPayload>();
  cancelled = output<void>();

  readonly form: RecordFormGroup = new FormGroup({
    name: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(3)] }),
    owner: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    status: new FormControl<RecordStatus>('active', { nonNullable: true, validators: [Validators.required] }),
    priority: new FormControl<RecordPriority>('medium', { nonNullable: true, validators: [Validators.required] }),
    category: new FormControl('', { nonNullable: true, validators: [Validators.required, Validators.minLength(2)] }),
    amount: new FormControl(0, { nonNullable: true, validators: [Validators.required, Validators.min(0)] }),
  });

  constructor() {
    // Sync form when the edited record or open state changes.
    effect(() => {
      const isOpen = this.open();
      const current = this.record();
      if (isOpen) {
        if (current) {
          this.form.reset({
            name: current.name,
            owner: current.owner,
            status: current.status,
            priority: current.priority,
            category: current.category,
            amount: current.amount,
          });
        } else {
          this.form.reset({
            name: '',
            owner: '',
            status: 'active',
            priority: 'medium',
            category: '',
            amount: 0,
          });
        }
        this.form.markAsPristine();
        this.form.markAsUntouched();
      }
    });
  }

  invalid(controlName: keyof RecordFormGroup['controls']): boolean {
    const c = this.form.controls[controlName];
    return c.invalid && (c.dirty || c.touched);
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }
    this.saved.emit(this.form.getRawValue());
  }

  onCancel(): void {
    this.cancelled.emit();
  }
}
