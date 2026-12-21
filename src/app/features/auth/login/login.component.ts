import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthService } from '../../../core/services/auth.service';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-[var(--bg)]">
      <div class="mx-auto flex min-h-screen max-w-6xl items-center justify-center px-4 py-10">
        <div class="grid w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xl md:grid-cols-2">
          <div class="hidden flex-col justify-between bg-gradient-to-br from-teal-800 via-teal-700 to-emerald-600 p-10 text-white md:flex">
            <div>
              <div class="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-sm">
                <span class="h-2 w-2 rounded-full bg-emerald-300"></span>
                Ops Dashboard
              </div>
              <h1 class="mt-6 text-3xl font-bold leading-tight">Control operativo en un solo lugar.</h1>
              <p class="mt-4 max-w-sm text-sm text-teal-50/90">
                Monitorea registros, estados y prioridades con una vista clara y acciones rápidas.
              </p>
            </div>
            <div class="rounded-xl bg-white/10 p-4 text-sm text-teal-50/90 ring-1 ring-white/15">
              <p class="font-medium text-white">Acceso de prueba</p>
              <p class="mt-1">Usuario: <span class="font-mono">admin@ops.com</span></p>
              <p>Contraseña: <span class="font-mono">admin123</span></p>
            </div>
          </div>

          <div class="p-8 sm:p-10">
            <div class="mb-8">
              <p class="text-sm font-semibold uppercase tracking-wider text-teal-700">Bienvenido</p>
              <h2 class="mt-2 text-2xl font-bold text-slate-900">Inicia sesión</h2>
              <p class="mt-2 text-sm text-slate-600">Usa tu cuenta para acceder al panel de operaciones.</p>
            </div>

            @if (sessionExpired()) {
              <div class="mb-5 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                Tu sesión expiró. Ingresa de nuevo para continuar.
              </div>
            }

            @if (errorMessage()) {
              <div class="mb-5 rounded-lg border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
                {{ errorMessage() }}
              </div>
            }

            <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate class="space-y-5">
              <div>
                <label for="email" class="mb-1.5 block text-sm font-medium text-slate-700">Correo electrónico</label>
                <input
                  id="email"
                  type="email"
                  formControlName="email"
                  autocomplete="username"
                  class="w-full rounded-lg border px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  [class.border-rose-300]="emailInvalid()"
                  [class.border-slate-300]="!emailInvalid()"
                  placeholder="nombre@empresa.com"
                />
                @if (emailInvalid()) {
                  <p class="mt-1.5 text-xs text-rose-600">
                    @if (form.controls.email.hasError('required')) { El correo es obligatorio. }
                    @else { Ingresa un correo válido. }
                  </p>
                }
              </div>

              <div>
                <label for="password" class="mb-1.5 block text-sm font-medium text-slate-700">Contraseña</label>
                <input
                  id="password"
                  type="password"
                  formControlName="password"
                  autocomplete="current-password"
                  class="w-full rounded-lg border px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-teal-600 focus:ring-2 focus:ring-teal-100"
                  [class.border-rose-300]="passwordInvalid()"
                  [class.border-slate-300]="!passwordInvalid()"
                  placeholder="••••••••"
                />
                @if (passwordInvalid()) {
                  <p class="mt-1.5 text-xs text-rose-600">
                    @if (form.controls.password.hasError('required')) { La contraseña es obligatoria. }
                    @else { Debe tener al menos 6 caracteres. }
                  </p>
                }
              </div>

              <button
                type="submit"
                [disabled]="submitting()"
                class="inline-flex w-full items-center justify-center rounded-lg bg-teal-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-teal-800 disabled:cursor-not-allowed disabled:opacity-70"
              >
                @if (submitting()) {
                  <span class="mr-2 inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white"></span>
                  Ingresando...
                } @else {
                  Ingresar
                }
              </button>
            </form>

            <p class="mt-6 text-center text-xs text-slate-500 md:hidden">
              Demo: admin@ops.com / admin123
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
})
export class LoginComponent {
  private readonly fb = inject(FormBuilder);
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);
  private readonly notify = inject(NotificationService);

  readonly submitting = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly sessionExpired = signal(this.route.snapshot.queryParamMap.get('reason') === 'expired');

  readonly form = this.fb.nonNullable.group({
    email: ['admin@ops.com', [Validators.required, Validators.email]],
    password: ['admin123', [Validators.required, Validators.minLength(6)]],
  });

  emailInvalid(): boolean {
    const c = this.form.controls.email;
    return c.invalid && (c.dirty || c.touched);
  }

  passwordInvalid(): boolean {
    const c = this.form.controls.password;
    return c.invalid && (c.dirty || c.touched);
  }

  onSubmit(): void {
    this.errorMessage.set(null);
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.auth.login(this.form.getRawValue()).subscribe({
      next: () => {
        this.notify.success('Sesión iniciada correctamente.');
        const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl') || '/dashboard';
        void this.router.navigateByUrl(returnUrl);
      },
      error: (err: unknown) => {
        const msg =
          typeof err === 'object' && err !== null && 'status' in err && (err as { status: number }).status === 401
            ? 'Correo o contraseña incorrectos.'
            : 'No se pudo iniciar sesión. Verifica la conexión con la API.';
        this.errorMessage.set(msg);
        this.submitting.set(false);
      },
    });
  }
}
