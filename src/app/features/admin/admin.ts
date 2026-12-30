import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Sensor, Series } from '../../core/models/iot.models';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-admin',
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin {
  private readonly http = inject(HttpClient);
  private readonly auth = inject(AuthService);

  readonly series = signal<Series[]>([]);
  readonly sensors = signal<Sensor[]>([]);
  seriesName = '';
  sensorName = '';
  sensorSeriesId = '';
  currentPassword = '';
  newPassword = '';
  message = '';

  constructor() {
    this.load();
  }

  load(): void {
    this.http.get<Series[]>('/series').subscribe({
      next: (series) => this.series.set(series),
    });
    this.http.get<Sensor[]>('/sensors').subscribe({
      next: (sensors) => this.sensors.set(sensors),
    });
  }

  addSeries(): void {
    this.http.post<Series>('/series', { name: this.seriesName }).subscribe({
      next: () => {
        this.seriesName = '';
        this.load();
      },
    });
  }

  deleteSeries(id: string): void {
    this.http.delete(`/series/${id}`).subscribe({ next: () => this.load() });
  }

  addSensor(): void {
    this.http
      .post<Sensor>('/sensors', {
        name: this.sensorName,
        seriesId: this.sensorSeriesId || undefined,
      })
      .subscribe({
        next: () => {
          this.sensorName = '';
          this.sensorSeriesId = '';
          this.load();
        },
      });
  }

  deleteSensor(id: string): void {
    this.http.delete(`/sensors/${id}`).subscribe({ next: () => this.load() });
  }

  changePassword(): void {
    this.auth.changePassword(this.currentPassword, this.newPassword).subscribe({
      next: () => {
        this.currentPassword = '';
        this.newPassword = '';
        this.message = 'Hasło zostało zmienione.';
      },
      error: () => {
        this.message = 'Nie udało się zmienić hasła.';
      },
    });
  }
}
