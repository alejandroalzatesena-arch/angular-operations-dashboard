import { Injectable, signal } from '@angular/core';

export type NoticeType = 'success' | 'error' | 'info' | 'warning';

export interface Notice {
  type: NoticeType;
  message: string;
}

@Injectable({ providedIn: 'root' })
export class NotificationService {
  private readonly _notice = signal<Notice | null>(null);
  readonly notice = this._notice.asReadonly();
  private timer: ReturnType<typeof setTimeout> | null = null;

  show(type: NoticeType, message: string, durationMs = 4000): void {
    this._notice.set({ type, message });
    if (this.timer) clearTimeout(this.timer);
    if (durationMs > 0) {
      this.timer = setTimeout(() => this.clear(), durationMs);
    }
  }

  success(message: string): void {
    this.show('success', message);
  }

  error(message: string): void {
    this.show('error', message, 6000);
  }

  info(message: string): void {
    this.show('info', message);
  }

  warning(message: string): void {
    this.show('warning', message, 6000);
  }

  clear(): void {
    this._notice.set(null);
    if (this.timer) {
      clearTimeout(this.timer);
      this.timer = null;
    }
  }
}
