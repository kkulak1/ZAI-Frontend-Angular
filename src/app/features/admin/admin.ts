import { Component } from '@angular/core';
import { SeriesManagement } from './series-management';
import { SensorsManagement } from './sensors-management';

@Component({
  imports: [SeriesManagement, SensorsManagement],
  selector: 'app-admin',
  templateUrl: './admin.html',
  styleUrl: './admin.css',
})
export class Admin {}
