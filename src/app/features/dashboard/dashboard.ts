import { HttpClient } from '@angular/common/http';
import { Component, inject, signal } from '@angular/core';
import { Measurement, Sensor, Series } from '../../core/models/iot.models';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.html',
  styleUrl: './dashboard.css',
})
export class Dashboard {
  private readonly http = inject(HttpClient);

  readonly series = signal<Series[]>([]);
  readonly sensors = signal<Sensor[]>([]);
  readonly measurements = signal<Measurement[]>([]);
  readonly selectedSeries = signal('');
  readonly selectedSensor = signal('');

  constructor() {
    this.loadData();
  }

  loadData(): void {
    this.http.get<Series[]>('/series').subscribe({
      next: (series) => this.series.set(series),
      error: () => this.series.set([]),
    });
    this.http.get<Sensor[]>('/sensors').subscribe({
      next: (sensors) => this.sensors.set(sensors),
      error: () => this.sensors.set([]),
    });
    this.http.get<Measurement[]>('/measurements').subscribe({
      next: (measurements) => this.measurements.set(measurements),
      error: () => this.measurements.set([]),
    });
  }

  filteredMeasurements(): Measurement[] {
    return this.measurements().filter((measurement) => {
      const seriesMatch =
        !this.selectedSeries() ||
        this.series()
          .find((series) => series.id === this.selectedSeries())
          ?.sensorIds?.includes(measurement.sensorId);
      const sensorMatch =
        !this.selectedSensor() || measurement.sensorId === this.selectedSensor();

      return seriesMatch && sensorMatch;
    });
  }

  chartPoints(): string {
    const values = this.filteredMeasurements()
      .slice(-20)
      .map((measurement) => measurement.value);
    if (values.length === 0) {
      return '';
    }

    const max = Math.max(...values, 1);
    const min = Math.min(...values, 0);
    const range = max - min || 1;

    return values
      .map((value, index) => {
        const x = values.length === 1 ? 300 : (index * 600) / (values.length - 1);
        const y = 180 - ((value - min) / range) * 160;
        return `${x},${y}`;
      })
      .join(' ');
  }

  selectSeries(value: string): void {
    this.selectedSeries.set(value);
  }

  selectSensor(value: string): void {
    this.selectedSensor.set(value);
  }
}
