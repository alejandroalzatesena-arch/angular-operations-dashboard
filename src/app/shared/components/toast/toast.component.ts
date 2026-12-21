import { Component, computed, inject } from '@angular/core';
import { NotificationService } from '../../../core/services/notification.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  template: `
    @if (notice(); as n) {
      <div class="pointer-events-none fixed right-4 top-4 z-[60] flex w-full max-w-sm justify-end">
        <div
          class="pointer-events-auto flex w-full items-start gap-3 rounded-xl border px-4 py-3 shadow-lg"
          [class]="toneClass()"
          role="status"
          aria-live="polite"
        >
          <span class="mt-0.5 text-base leading-none">{{ icon() }}</span>
          <p class="flex-1 text-sm font-medium">{{ n.message }}</p>
          <button
            type="button"
            class="rounded p-1 text-current/70 hover:bg-black/5 hover:text-current"
            (click)="svc.clear()"
            aria-label="Cerrar aviso"
          >
            ✕
          </button>
        </div>
      </div>
    }
  `,
})
export class ToastComponent {
  readonly svc = inject(NotificationService);
  readonly notice = this.svc.notice;

  readonly toneClass = computed(() => {
    switch (this.notice()?.type) {
      case 'success':
        return 'border-emerald-200 bg-emerald-50 text-emerald-900';
      case 'error':
        return 'border-rose-200 bg-rose-50 text-rose-900';
      case 'warning':
        return 'border-amber-200 bg-amber-50 text-amber-900';
      default:
        return 'border-sky-200 bg-sky-50 text-sky-900';
    }
  });

  readonly icon = computed(() => {
    switch (this.notice()?.type) {
      case 'success':
        return '✓';
      case 'error':
        return '!';
      case 'warning':
        return '!';
      default:
        return 'i';
    }
  });
}
