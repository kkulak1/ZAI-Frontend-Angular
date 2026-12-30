import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, finalize, throwError } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ProblemDetails } from '../models/iot.models';
import { RequestStateService } from '../services/request-state.service';

export const apiInterceptor: HttpInterceptorFn = (request, next) => {
  const requestState = inject(RequestStateService);
  const apiRequest = request.clone({
    url: request.url.startsWith('http')
      ? request.url
      : `${environment.apiUrl}${request.url.startsWith('/') ? request.url : `/${request.url}`}`,
    withCredentials: true,
  });

  requestState.begin();

  return next(apiRequest).pipe(
    catchError((error: HttpErrorResponse) => {
      if ([401, 422, 500].includes(error.status)) {
        const problem: ProblemDetails =
          error.error && typeof error.error === 'object'
            ? error.error
            : {
                title: 'Błąd żądania',
                status: error.status,
                detail: error.message,
              };

        requestState.setProblem(problem);
      }

      return throwError(() => error);
    }),
    finalize(() => requestState.end()),
  );
};
