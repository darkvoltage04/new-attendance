import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTabsModule } from '@angular/material/tabs';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatMenuModule } from '@angular/material/menu';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { ReportService } from '../../services/report.service';
import { AttendanceReport, LeaveReport, ShiftReport, AttendanceSummary, LeaveSummary } from '../../models/report.model';
import { LeaveBalance } from '../../models/leave.model';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatTabsModule,
    MatTableModule,
    MatPaginatorModule,
    MatChipsModule,
    MatTooltipModule,
    MatMenuModule
  ],
  templateUrl: './reports.component.html',
  styleUrls: ['./reports.component.css']
})
export class ReportsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  currentUser: any = null;
  isLoading = false;
  
  // Filter form
  filterForm: FormGroup;
  
  // Data
  attendanceReports: AttendanceReport[] = [];
  leaveReports: LeaveReport[] = [];
  shiftReports: ShiftReport[] = [];
  attendanceSummary: AttendanceSummary | null = null;
  leaveSummary: LeaveSummary | null = null;
  
  // Table configuration
  attendanceDisplayedColumns: string[] = ['employee', 'date', 'clockIn', 'clockOut', 'workHours', 'status', 'overtime'];
  leaveDisplayedColumns: string[] = ['employee', 'leaveType', 'startDate', 'endDate', 'totalDays', 'status', 'reason'];
  shiftDisplayedColumns: string[] = ['employee', 'date', 'startTime', 'endTime', 'duration', 'status'];
  
  // Pagination
  totalRecords = 0;
  pageSize = 10;
  pageIndex = 0;
  pageSizeOptions = [5, 10, 25, 50];
  
  // UI state
  selectedTabIndex = 0;
  selectedReportType = 'attendance';

  constructor(
    private authService: AuthService,
    private reportService: ReportService,
    private fb: FormBuilder
  ) {
    this.filterForm = this.fb.group({
      startDate: [new Date(new Date().getFullYear(), new Date().getMonth(), 1)],
      endDate: [new Date()],
      department: [''],
      employeeId: [''],
      reportType: ['attendance']
    });
  }

  ngOnInit(): void {
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.currentUser = user;
        if (user) {
          this.loadReports();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadReports(): void {
    if (!this.currentUser) return;

    this.isLoading = true;
    const filterValues = this.filterForm.value;

    // Load attendance reports
    this.reportService.getAttendanceReports(filterValues).subscribe({
      next: (reports) => {
        this.attendanceReports = reports;
        this.totalRecords = reports.length;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading attendance reports:', error);
        this.isLoading = false;
      }
    });

    // Load leave reports
    this.reportService.getLeaveReports(filterValues).subscribe({
      next: (reports) => {
        this.leaveReports = reports;
      },
      error: (error) => {
        console.error('Error loading leave reports:', error);
      }
    });

    // Load shift reports
    this.reportService.getShiftReports(filterValues).subscribe({
      next: (reports) => {
        this.shiftReports = reports;
      },
      error: (error) => {
        console.error('Error loading shift reports:', error);
      }
    });

    // Load summary data
    this.loadSummaryData();
  }

  private loadSummaryData(): void {
    const filterValues = this.filterForm.value;

    // Load attendance summary
    this.reportService.getAttendanceSummary(filterValues).subscribe({
      next: (summary) => {
        this.attendanceSummary = summary;
      },
      error: (error) => {
        console.error('Error loading attendance summary:', error);
      }
    });

    // Load leave summary
    this.reportService.getLeaveSummary(filterValues).subscribe({
      next: (summary) => {
        this.leaveSummary = summary;
      },
      error: (error) => {
        console.error('Error loading leave summary:', error);
      }
    });
  }

  onFilterChange(): void {
    this.pageIndex = 0;
    this.loadReports();
  }

  onReportTypeChange(): void {
    this.selectedReportType = this.filterForm.get('reportType')?.value;
    this.loadReports();
  }

  exportReport(): void {
    const filterValues = this.filterForm.value;
    const reportType = this.selectedReportType;
    
    this.reportService.exportReportByType(reportType, filterValues).subscribe({
      next: (blob) => {
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${reportType}_report_${new Date().toISOString().split('T')[0]}.xlsx`;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      error: (error) => {
        console.error('Error exporting report:', error);
      }
    });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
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
      case 'APPROVED':
        return 'primary';
      case 'PENDING':
        return 'warn';
      case 'REJECTED':
        return 'accent';
      case 'SCHEDULED':
        return 'primary';
      case 'COMPLETED':
        return 'accent';
      case 'CANCELLED':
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
      case 'APPROVED':
        return 'check_circle';
      case 'PENDING':
        return 'schedule';
      case 'REJECTED':
        return 'cancel';
      case 'SCHEDULED':
        return 'schedule';
      case 'COMPLETED':
        return 'check_circle';
      case 'CANCELLED':
        return 'cancel';
      default:
        return 'help';
    }
  }

  formatTime(time: string | Date): string {
    if (!time) return '-';
    if (typeof time === 'string') return time;
    return new Date(time).toLocaleTimeString('en-US', { 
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

  getPagedAttendanceReports(): AttendanceReport[] {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    return this.attendanceReports.slice(start, end);
  }

  getPagedLeaveReports(): LeaveReport[] {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    return this.leaveReports.slice(start, end);
  }

  getPagedShiftReports(): ShiftReport[] {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    return this.shiftReports.slice(start, end);
  }

  getTotalRecords(): number {
    switch (this.selectedReportType) {
      case 'attendance':
        return this.attendanceReports.length;
      case 'leave':
        return this.leaveReports.length;
      case 'shift':
        return this.shiftReports.length;
      default:
        return 0;
    }
  }

  getPagedData(): any[] {
    switch (this.selectedReportType) {
      case 'attendance':
        return this.getPagedAttendanceReports();
      case 'leave':
        return this.getPagedLeaveReports();
      case 'shift':
        return this.getPagedShiftReports();
      default:
        return [];
    }
  }

  getDisplayedColumns(): string[] {
    switch (this.selectedReportType) {
      case 'attendance':
        return this.attendanceDisplayedColumns;
      case 'leave':
        return this.leaveDisplayedColumns;
      case 'shift':
        return this.shiftDisplayedColumns;
      default:
        return [];
    }
  }

  getAttendancePercentage(): number {
    if (!this.attendanceSummary) return 0;
    return Math.round((this.attendanceSummary.presentDays / this.attendanceSummary.totalDays) * 100);
  }

  getLeaveUtilizationPercentage(): number {
    if (!this.leaveSummary) return 0;
    const totalUsed = this.leaveSummary.leaveBalances.reduce((sum: number, balance: LeaveBalance) => sum + balance.usedDays, 0);
    const totalAvailable = this.leaveSummary.leaveBalances.reduce((sum: number, balance: LeaveBalance) => sum + balance.totalDays, 0);
    return totalAvailable > 0 ? Math.round((totalUsed / totalAvailable) * 100) : 0;
  }

  getAverageWorkHours(): number {
    if (!this.attendanceSummary) return 0;
    return Math.round((this.attendanceSummary.totalWorkHours / this.attendanceSummary.totalDays) * 10) / 10;
  }

  isManager(): boolean {
    return this.authService.isManager();
  }

  getReportTitle(): string {
    switch (this.selectedReportType) {
      case 'attendance':
        return 'Attendance Reports';
      case 'leave':
        return 'Leave Reports';
      case 'shift':
        return 'Shift Reports';
      default:
        return 'Reports';
    }
  }
}
