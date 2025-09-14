import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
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
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { MatExpansionModule } from '@angular/material/expansion';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { LeaveService } from '../../services/leave.service';
import { LeaveRequest, LeaveType, LeaveBalance, LeaveSummary } from '../../models/leave.model';

@Component({
  selector: 'app-leave',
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
    MatTooltipModule,
    MatDialogModule,
    MatTabsModule,
    MatExpansionModule
  ],
  templateUrl: './leave.component.html',
  styleUrls: ['./leave.component.css']
})
export class LeaveComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  currentUser: any = null;
  isLoading = false;
  
  // Leave request form
  leaveRequestForm: FormGroup;
  
  // Data
  leaveTypes: LeaveType[] = [];
  leaveBalances: LeaveBalance[] = [];
  leaveRequests: LeaveRequest[] = [];
  pendingRequests: LeaveRequest[] = [];
  leaveSummary: LeaveSummary | null = null;
  
  // Table configuration
  displayedColumns: string[] = ['leaveType', 'startDate', 'endDate', 'totalDays', 'status', 'appliedDate', 'actions'];
  pendingDisplayedColumns: string[] = ['employee', 'leaveType', 'startDate', 'endDate', 'totalDays', 'reason', 'actions'];
  
  // Pagination
  totalRecords = 0;
  pageSize = 10;
  pageIndex = 0;
  pageSizeOptions = [5, 10, 25, 50];
  
  // UI state
  selectedTabIndex = 0;
  showLeaveRequestForm = false;

  constructor(
    private authService: AuthService,
    private leaveService: LeaveService,
    private fb: FormBuilder,
    private dialog: MatDialog
  ) {
    this.leaveRequestForm = this.fb.group({
      leaveTypeId: ['', Validators.required],
      startDate: ['', Validators.required],
      endDate: ['', Validators.required],
      reason: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  ngOnInit(): void {
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.currentUser = user;
        if (user) {
          this.loadLeaveData();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadLeaveData(): void {
    if (!this.currentUser) return;

    this.isLoading = true;

    // Load leave types
    this.leaveService.getLeaveTypes().subscribe({
      next: (types) => {
        this.leaveTypes = types;
      },
      error: (error) => {
        console.error('Error loading leave types:', error);
      }
    });

    // Load leave balances
    this.leaveService.getLeaveBalances(this.currentUser.id).subscribe({
      next: (balances) => {
        this.leaveBalances = balances;
      },
      error: (error) => {
        console.error('Error loading leave balances:', error);
      }
    });

    // Load leave requests
    this.leaveService.getLeaveRequests(this.currentUser.id).subscribe({
      next: (requests) => {
        this.leaveRequests = requests;
        this.totalRecords = requests.length;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading leave requests:', error);
        this.isLoading = false;
      }
    });

    // Load leave summary
    this.leaveService.getLeaveSummary(this.currentUser.id).subscribe({
      next: (summary) => {
        this.leaveSummary = summary;
      },
      error: (error) => {
        console.error('Error loading leave summary:', error);
      }
    });

    // Load pending requests for managers
    if (this.authService.isManager()) {
      this.leaveService.getPendingLeaveRequests().subscribe({
        next: (requests) => {
          this.pendingRequests = requests;
        },
        error: (error) => {
          console.error('Error loading pending requests:', error);
        }
      });
    }
  }

  onSubmitLeaveRequest(): void {
    if (this.leaveRequestForm.valid && this.currentUser) {
      const formValue = this.leaveRequestForm.value;
      const leaveRequest: Partial<LeaveRequest> = {
        employeeId: this.currentUser.id,
        leaveType: this.leaveTypes.find(lt => lt.id === formValue.leaveTypeId),
        startDate: formValue.startDate,
        endDate: formValue.endDate,
        reason: formValue.reason,
        status: 'PENDING',
        appliedDate: new Date()
      };

      this.leaveService.submitLeaveRequest(leaveRequest).subscribe({
        next: (request) => {
          this.leaveRequests.unshift(request);
          this.leaveRequestForm.reset();
          this.showLeaveRequestForm = false;
          this.loadLeaveData(); // Refresh data
        },
        error: (error) => {
          console.error('Error submitting leave request:', error);
        }
      });
    }
  }

  approveLeaveRequest(requestId: number): void {
    this.leaveService.approveLeaveRequest(requestId).subscribe({
      next: () => {
        this.loadLeaveData(); // Refresh data
      },
      error: (error) => {
        console.error('Error approving leave request:', error);
      }
    });
  }

  rejectLeaveRequest(requestId: number, reason: string): void {
    this.leaveService.rejectLeaveRequest(requestId, reason).subscribe({
      next: () => {
        this.loadLeaveData(); // Refresh data
      },
      error: (error) => {
        console.error('Error rejecting leave request:', error);
      }
    });
  }

  cancelLeaveRequest(requestId: number): void {
    this.leaveService.cancelLeaveRequest(requestId).subscribe({
      next: () => {
        this.loadLeaveData(); // Refresh data
      },
      error: (error) => {
        console.error('Error cancelling leave request:', error);
      }
    });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'APPROVED':
        return 'primary';
      case 'PENDING':
        return 'warn';
      case 'REJECTED':
        return 'accent';
      case 'CANCELLED':
        return 'warn';
      default:
        return 'primary';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'APPROVED':
        return 'check_circle';
      case 'PENDING':
        return 'schedule';
      case 'REJECTED':
        return 'cancel';
      case 'CANCELLED':
        return 'block';
      default:
        return 'help';
    }
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getPagedRequests(): LeaveRequest[] {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    return this.leaveRequests.slice(start, end);
  }

  canCancelRequest(request: LeaveRequest): boolean {
    return request.status === 'PENDING' && 
           new Date(request.startDate) > new Date() &&
           this.currentUser?.id === request.employeeId;
  }

  canApproveReject(request: LeaveRequest): boolean {
    return request.status === 'PENDING' && this.authService.isManager();
  }

  getLeaveTypeName(leaveTypeId: number): string {
    const leaveType = this.leaveTypes.find(lt => lt.id === leaveTypeId);
    return leaveType ? leaveType.name : 'Unknown';
  }

  getRemainingBalance(leaveTypeId: number): number {
    const balance = this.leaveBalances.find(lb => lb.leaveTypeId === leaveTypeId);
    return balance ? balance.remainingDays : 0;
  }

  calculateTotalDays(startDate: Date, endDate: Date): number {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const timeDiff = end.getTime() - start.getTime();
    return Math.ceil(timeDiff / (1000 * 3600 * 24)) + 1; // +1 to include both start and end dates
  }

  onDateChange(): void {
    const startDate = this.leaveRequestForm.get('startDate')?.value;
    const endDate = this.leaveRequestForm.get('endDate')?.value;
    
    if (startDate && endDate) {
      const totalDays = this.calculateTotalDays(startDate, endDate);
      // You could add a field to display total days in the form
    }
  }

  toggleLeaveRequestForm(): void {
    this.showLeaveRequestForm = !this.showLeaveRequestForm;
  }

  isManager(): boolean {
    return this.authService.isManager();
  }

  getTotalLeaveBalance(): number {
    if (!this.leaveSummary?.leaveBalances) return 0;
    return this.leaveSummary.leaveBalances.reduce((total, balance) => total + balance.remainingDays, 0);
  }
}
