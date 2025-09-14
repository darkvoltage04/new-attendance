import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatGridListModule } from '@angular/material/grid-list';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { AttendanceService } from '../../services/attendance.service';
import { LeaveService } from '../../services/leave.service';
import { Attendance, AttendanceSummary } from '../../models/attendance.model';
import { LeaveSummary } from '../../models/leave.model';

interface DashboardCard {
  title: string;
  value: string | number;
  icon: string;
  color: string;
  action?: () => void;
  route?: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    CommonModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatGridListModule,
    MatProgressSpinnerModule
  ],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  currentUser: any = null;
  isLoading = true;
  todayAttendance: Attendance | null = null;
  attendanceSummary: AttendanceSummary | null = null;
  leaveSummary: LeaveSummary | null = null;

  dashboardCards: DashboardCard[] = [];

  constructor(
    private authService: AuthService,
    private attendanceService: AttendanceService,
    private leaveService: LeaveService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.currentUser = user;
        if (user) {
          this.loadDashboardData();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadDashboardData(): void {
    if (!this.currentUser) return;

    this.isLoading = true;

    // Load today's attendance
    this.attendanceService.getTodayAttendance(this.currentUser.id).subscribe({
      next: (attendance) => {
        this.todayAttendance = attendance;
        this.updateDashboardCards();
      },
      error: (error) => {
        console.error('Error loading today attendance:', error);
        this.updateDashboardCards();
      }
    });

    // Load attendance summary for current month
    const startDate = new Date();
    startDate.setDate(1);
    const endDate = new Date();

    this.attendanceService.getAttendanceSummary(this.currentUser.id, startDate, endDate).subscribe({
      next: (summary) => {
        this.attendanceSummary = summary;
        this.updateDashboardCards();
      },
      error: (error) => {
        console.error('Error loading attendance summary:', error);
        this.updateDashboardCards();
      }
    });

    // Load leave summary
    this.leaveService.getLeaveSummary(this.currentUser.id).subscribe({
      next: (summary) => {
        this.leaveSummary = summary;
        this.updateDashboardCards();
      },
      error: (error) => {
        console.error('Error loading leave summary:', error);
        this.updateDashboardCards();
      }
    });
  }

  private updateDashboardCards(): void {
    this.dashboardCards = [
      {
        title: 'Today\'s Status',
        value: this.getTodayStatus(),
        icon: 'access_time',
        color: this.getTodayStatusColor(),
        route: '/attendance'
      },
      {
        title: 'Work Hours This Month',
        value: this.attendanceSummary?.totalWorkHours || 0,
        icon: 'schedule',
        color: '#4caf50',
        route: '/attendance'
      },
      {
        title: 'Leave Balance',
        value: this.getTotalLeaveBalance(),
        icon: 'event_available',
        color: '#2196f3',
        route: '/leave'
      },
      {
        title: 'Pending Requests',
        value: this.leaveSummary?.totalPendingRequests || 0,
        icon: 'pending_actions',
        color: '#ff9800',
        route: '/leave'
      }
    ];

    this.isLoading = false;
  }

  private getTodayStatus(): string {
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

  private getTodayStatusColor(): string {
    const status = this.getTodayStatus();
    switch (status) {
      case 'Currently Working':
        return '#4caf50';
      case 'Completed':
        return '#2196f3';
      case 'Absent':
        return '#f44336';
      default:
        return '#9e9e9e';
    }
  }

  private getTotalLeaveBalance(): number {
    if (!this.leaveSummary?.leaveBalances) return 0;
    return this.leaveSummary.leaveBalances.reduce((total, balance) => total + balance.remainingDays, 0);
  }

  clockIn(): void {
    if (!this.currentUser || this.todayAttendance?.clockInTime) return;

    this.attendanceService.clockIn(this.currentUser.id).subscribe({
      next: (attendance) => {
        this.todayAttendance = attendance;
        this.updateDashboardCards();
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
        this.updateDashboardCards();
      },
      error: (error) => {
        console.error('Error clocking out:', error);
      }
    });
  }

  navigateTo(route: string): void {
    this.router.navigate([route]);
  }

  canClockIn(): boolean {
    return Boolean(!this.todayAttendance?.clockInTime);
  }

  canClockOut(): boolean {
    return !!(this.todayAttendance?.clockInTime && !this.todayAttendance?.clockOutTime);
  }
}
