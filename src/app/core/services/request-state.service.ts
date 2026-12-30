import { Injectable, signal } from '@angular/core';
import { ProblemDetails } from '../models/iot.models';

@Injectable({ providedIn: 'root' })
export class RequestStateService {
  readonly loading = signal(false);
  readonly problem = signal<ProblemDetails | null>(null);

  private pendingRequests = 0;

  begin(): void {
    this.pendingRequests += 1;
    this.loading.set(true);
  }

  end(): void {
    this.pendingRequests = Math.max(0, this.pendingRequests - 1);
    this.loading.set(this.pendingRequests > 0);
  }

  setProblem(problem: ProblemDetails | null): void {
    this.problem.set(problem);
  }
}
