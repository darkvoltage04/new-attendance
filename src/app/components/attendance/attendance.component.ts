import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { AttendanceService } from '../../services/attendance.service';
import { Attendance, AttendanceRecord, AttendanceSummary } from '../../models/attendance.model';

@Component({
  selector: 'app-attendance',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatTooltipModule
  ],
  templateUrl: './attendance.component.html',
  styleUrls: ['./attendance.component.css']
})
export class AttendanceComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  currentUser: any = null;
  isLoading = false;
  todayAttendance: Attendance | null = null;
  attendanceRecords: AttendanceRecord[] = [];
  attendanceSummary: AttendanceSummary | null = null;
  
  filterForm: FormGroup;
  displayedColumns: string[] = ['date', 'clockIn', 'clockOut', 'workHours', 'status', 'overtime'];
  
  // Pagination
  totalRecords = 0;
  pageSize = 10;
  pageIndex = 0;
  pageSizeOptions = [5, 10, 25, 50];

  constructor(
    private authService: AuthService,
    private attendanceService: AttendanceService,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({
      startDate: [new Date(new Date().getFullYear(), new Date().getMonth(), 1)],
      endDate: [new Date()],
      status: ['']
    });
  }

  ngOnInit(): void {
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.currentUser = user;
        if (user) {
          this.loadTodayAttendance();
          this.loadAttendanceHistory();
          this.loadAttendanceSummary();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadTodayAttendance(): void {
    if (!this.currentUser) return;

    this.attendanceService.getTodayAttendance(this.currentUser.id).subscribe({
      next: (attendance) => {
        this.todayAttendance = attendance;
      },
      error: (error) => {
        console.error('Error loading today attendance:', error);
      }
    });
  }

  private loadAttendanceHistory(): void {
    if (!this.currentUser) return;

    this.isLoading = true;
    const startDate = this.filterForm.value.startDate;
    const endDate = this.filterForm.value.endDate;

    this.attendanceService.getAttendanceHistory(this.currentUser.id, startDate, endDate).subscribe({
      next: (records) => {
        this.attendanceRecords = records;
        this.totalRecords = records.length;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading attendance history:', error);
        this.isLoading = false;
      }
    });
  }

  private loadAttendanceSummary(): void {
    if (!this.currentUser) return;

    const startDate = this.filterForm.value.startDate;
    const endDate = this.filterForm.value.endDate;

    this.attendanceService.getAttendanceSummary(this.currentUser.id, startDate, endDate).subscribe({
      next: (summary) => {
        this.attendanceSummary = summary;
      },
      error: (error) => {
        console.error('Error loading attendance summary:', error);
      }
    });
  }

  onFilterChange(): void {
    this.pageIndex = 0;
    this.loadAttendanceHistory();
    this.loadAttendanceSummary();
  }

  clockIn(): void {
    if (!this.currentUser || this.todayAttendance?.clockInTime) return;

    this.attendanceService.clockIn(this.currentUser.id).subscribe({
      next: (attendance) => {
        this.todayAttendance = attendance;
        this.loadAttendanceHistory();
        this.loadAttendanceSummary();
      },
      error: (error) => {
        console.error('Error clocking in:', error);
      }
    });
  }

  clockOut(): void {
    if (!this.currentUser || !this.todayAttendance?.clockInTime || this.todayAttendance.clockOutTime) return;

    this.attendanceService.clockOut(this.currentUser.id).subscribe({
      next: (attendance) => {
        this.todayAttendance = attendance;
        this.loadAttendanceHistory();
        this.loadAttendanceSummary();
      },
      error: (error) => {
        console.error('Error clocking out:', error);
      }
    });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
    // In a real app, you would implement server-side pagination here
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'PRESENT':
        return 'primary';
      case 'LATE':
        return 'warn';
      case 'ABSENT':
        return 'accent';
      case 'HALF_DAY':
        return 'warn';
      default:
        return 'primary';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'PRESENT':
        return 'check_circle';
      case 'LATE':
        return 'schedule';
      case 'ABSENT':
        return 'cancel';
      case 'HALF_DAY':
        return 'schedule';
      default:
        return 'help';
    }
  }

  canClockIn(): boolean {
    return !this.todayAttendance?.clockInTime;
  }

  canClockOut(): boolean {
    return !!(this.todayAttendance?.clockInTime && !this.todayAttendance?.clockOutTime);
  }

  formatTime(date: Date | undefined): string {
    if (!date) return '-';
    return new Date(date).toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getPagedRecords(): AttendanceRecord[] {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    return this.attendanceRecords.slice(start, end);
  }

  getTodayStatus(): string {
    if (!this.todayAttendance) {
      return 'Not Clocked In';
    }

    if (this.todayAttendance.clockInTime && !this.todayAttendance.clockOutTime) {
      return 'Currently Working';
    }

    if (this.todayAttendance.clockInTime && this.todayAttendance.clockOutTime) {
      return 'Completed';
    }

    return 'Absent';
  }

  getTodayStatusClass(): string {
    const status = this.getTodayStatus();
    switch (status) {
      case 'Currently Working':
        return 'working';
      case 'Completed':
        return 'present';
      case 'Absent':
        return 'absent';
      default:
        return 'not-clocked';
    }
  }

  getTodayStatusIcon(): string {
    const status = this.getTodayStatus();
    switch (status) {
      case 'Currently Working':
        return 'schedule';
      case 'Completed':
        return 'check_circle';
      case 'Absent':
        return 'cancel';
      default:
        return 'schedule';
    }
  }
}
