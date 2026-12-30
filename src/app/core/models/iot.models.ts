export interface Series {
  id: string;
  name: string;
  description?: string;
  sensorIds?: string[];
  createdAt?: string;
  updatedAt?: string;
}

export interface Sensor {
  id: string;
  name: string;
  seriesId?: string;
  unit?: string;
  location?: string;
  active?: boolean;
  createdAt?: string;
  updatedAt?: string;
}

export interface Measurement {
  id: string;
  sensorId: string;
  value: number;
  timestamp: string;
  seriesId?: string;
}

export interface ProblemDetails {
  type?: string;
  title?: string;
  status?: number;
  detail?: string;
  instance?: string;
  errors?: Record<string, string[]>;
}
