import { Component, computed, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-dashboard-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <div class="min-h-screen bg-[var(--bg)]">
      <div class="flex min-h-screen">
        <!-- Sidebar -->
        <aside class="hidden w-64 flex-col border-r border-slate-200 bg-white lg:flex">
          <div class="flex h-16 items-center gap-3 border-b border-slate-200 px-6">
            <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-sm font-bold text-white">OP</div>
            <div>
              <p class="text-sm font-semibold text-slate-900">Ops Dashboard</p>
              <p class="text-xs text-slate-500">Panel operativo</p>
            </div>
          </div>

          <nav class="flex-1 space-y-1 px-3 py-4">
            <a
              routerLink="/dashboard"
              routerLinkActive="bg-teal-50 text-teal-800 ring-1 ring-teal-100"
              class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              <span class="inline-flex h-5 w-5 items-center justify-center rounded bg-slate-100 text-[11px] text-slate-600">▦</span>
              Registros
            </a>
          </nav>

          <div class="border-t border-slate-200 p-4">
            <div class="rounded-lg bg-slate-50 p-3">
              <p class="text-xs font-medium text-slate-500">Entorno</p>
              <p class="mt-1 text-sm text-slate-700">API configurable por <span class="font-mono text-xs">environment.ts</span></p>
            </div>
          </div>
        </aside>

        <!-- Main -->
        <div class="flex min-w-0 flex-1 flex-col">
          <header class="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-slate-200 bg-white/90 px-4 backdrop-blur sm:px-6">
            <div class="flex items-center gap-3">
              <div class="flex h-9 w-9 items-center justify-center rounded-lg bg-teal-700 text-sm font-bold text-white lg:hidden">OP</div>
              <div>
                <p class="text-sm font-semibold text-slate-900">Panel de operaciones</p>
                <p class="hidden text-xs text-slate-500 sm:block">Gestión de registros operativos</p>
              </div>
            </div>

            <div class="flex items-center gap-3">
              <div class="hidden text-right sm:block">
                <p class="text-sm font-medium text-slate-800">{{ userName() }}</p>
                <p class="text-xs text-slate-500">{{ userEmail() }}</p>
              </div>
              <div class="flex h-9 w-9 items-center justify-center rounded-full bg-teal-100 text-sm font-semibold text-teal-800">
                {{ initials() }}
              </div>
              <button
                type="button"
                (click)="logout()"
                class="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Salir
              </button>
            </div>
          </header>

          <main class="flex-1 px-4 py-6 sm:px-6">
            <router-outlet />
          </main>
        </div>
      </div>
    </div>
  `,
})
export class DashboardLayoutComponent {
  private readonly auth = inject(AuthService);
  private readonly router = inject(Router);

  readonly user = this.auth.user;
  readonly userName = computed(() => this.user()?.name ?? 'Usuario');
  readonly userEmail = computed(() => this.user()?.email ?? '');
  readonly initials = computed(() => {
    const name = this.userName().trim();
    if (!name) return 'U';
    const parts = name.split(/\s+/).slice(0, 2);
    return parts.map((p) => p[0]?.toUpperCase() ?? '').join('');
  });

  logout(): void {
    this.auth.logout(false);
  }
}
