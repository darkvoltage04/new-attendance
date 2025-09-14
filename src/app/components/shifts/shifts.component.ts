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
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { ShiftService } from '../../services/shift.service';
import { Shift, ShiftSwapRequest } from '../../models/shift.model';

@Component({
  selector: 'app-shifts',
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
    MatTabsModule
  ],
  templateUrl: './shifts.component.html',
  styleUrls: ['./shifts.component.css']
})
export class ShiftsComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  currentUser: any = null;
  isLoading = false;
  
  // Data
  myShifts: Shift[] = [];
  allShifts: Shift[] = [];
  shiftSwapRequests: ShiftSwapRequest[] = [];
  availableShifts: Shift[] = [];
  
  // Forms
  shiftSwapForm: FormGroup;
  
  // Table configuration
  displayedColumns: string[] = ['date', 'startTime', 'endTime', 'duration', 'status', 'actions'];
  swapDisplayedColumns: string[] = ['requester', 'originalShift', 'requestedShift', 'reason', 'status', 'actions'];
  
  // Pagination
  totalRecords = 0;
  pageSize = 10;
  pageIndex = 0;
  pageSizeOptions = [5, 10, 25, 50];
  
  // UI state
  selectedTabIndex = 0;
  selectedDate: Date = new Date();
  showSwapForm = false;
  selectedShiftForSwap: Shift | null = null;

  constructor(
    private authService: AuthService,
    private shiftService: ShiftService,
    private fb: FormBuilder,
    private dialog: MatDialog
  ) {
    this.shiftSwapForm = this.fb.group({
      requestedShiftId: ['', Validators.required],
      reason: ['', [Validators.required, Validators.minLength(10)]]
    });
  }

  ngOnInit(): void {
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.currentUser = user;
        if (user) {
          this.loadShiftData();
        }
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadShiftData(): void {
    if (!this.currentUser) return;

    this.isLoading = true;

    // Load my shifts
    this.shiftService.getMyShifts(this.currentUser.id).subscribe({
      next: (shifts) => {
        this.myShifts = shifts;
        this.totalRecords = shifts.length;
        this.isLoading = false;
      },
      error: (error: any) => {
        console.error('Error loading my shifts:', error);
        this.isLoading = false;
      }
    });

    // Load all shifts (for managers)
    if (this.authService.isManager()) {
      this.shiftService.getAllShifts().subscribe({
        next: (shifts) => {
          this.allShifts = shifts;
        },
        error: (error: any) => {
          console.error('Error loading all shifts:', error);
        }
      });
    }

    // Load shift swap requests
    this.shiftService.getShiftSwapRequests(this.currentUser.id).subscribe({
      next: (requests) => {
        this.shiftSwapRequests = requests;
      },
      error: (error: any) => {
        console.error('Error loading shift swap requests:', error);
      }
    });

    // Load available shifts for swapping
    this.loadAvailableShifts();
  }

  private loadAvailableShifts(): void {
    this.shiftService.getAvailableShifts().subscribe({
      next: (shifts) => {
        this.availableShifts = shifts;
      },
      error: (error: any) => {
        console.error('Error loading available shifts:', error);
      }
    });
  }

  onDateSelected(date: Date): void {
    this.selectedDate = date;
    this.loadShiftsForDate(date);
  }

  private loadShiftsForDate(date: Date): void {
    // Filter shifts for the selected date
    const dateStr = date.toISOString().split('T')[0];
    // Implementation would filter shifts based on selected date
  }

  requestShiftSwap(shift: Shift): void {
    this.selectedShiftForSwap = shift;
    this.showSwapForm = true;
    this.shiftSwapForm.patchValue({
      requestedShiftId: '',
      reason: ''
    });
  }

  onSubmitShiftSwap(): void {
    if (this.shiftSwapForm.valid && this.selectedShiftForSwap && this.currentUser) {
      const formValue = this.shiftSwapForm.value;
      const swapRequest: Partial<ShiftSwapRequest> = {
        requesterId: this.currentUser.id,
        originalShiftId: this.selectedShiftForSwap.id,
        requestedShiftId: formValue.requestedShiftId,
        reason: formValue.reason,
        status: 'PENDING',
        requestedDate: new Date()
      };

      this.shiftService.requestShiftSwap(swapRequest).subscribe({
        next: (request) => {
          this.shiftSwapRequests.unshift(request);
          this.shiftSwapForm.reset();
          this.showSwapForm = false;
          this.selectedShiftForSwap = null;
          this.loadShiftData(); // Refresh data
        },
        error: (error: any) => {
          console.error('Error requesting shift swap:', error);
        }
      });
    }
  }

  approveShiftSwap(requestId: number): void {
    this.shiftService.approveShiftSwap(requestId).subscribe({
      next: () => {
        this.loadShiftData(); // Refresh data
      },
      error: (error: any) => {
        console.error('Error approving shift swap:', error);
      }
    });
  }

  rejectShiftSwap(requestId: number, reason: string): void {
    this.shiftService.rejectShiftSwap(requestId, reason).subscribe({
      next: () => {
        this.loadShiftData(); // Refresh data
      },
      error: (error: any) => {
        console.error('Error rejecting shift swap:', error);
      }
    });
  }

  cancelShiftSwap(requestId: number): void {
    this.shiftService.cancelShiftSwap(requestId).subscribe({
      next: () => {
        this.loadShiftData(); // Refresh data
      },
      error: (error: any) => {
        console.error('Error cancelling shift swap:', error);
      }
    });
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'SCHEDULED':
        return 'primary';
      case 'COMPLETED':
        return 'accent';
      case 'CANCELLED':
        return 'warn';
      case 'PENDING':
        return 'warn';
      case 'APPROVED':
        return 'primary';
      case 'REJECTED':
        return 'accent';
      default:
        return 'primary';
    }
  }

  getStatusIcon(status: string): string {
    switch (status) {
      case 'SCHEDULED':
        return 'schedule';
      case 'COMPLETED':
        return 'check_circle';
      case 'CANCELLED':
        return 'cancel';
      case 'PENDING':
        return 'schedule';
      case 'APPROVED':
        return 'check';
      case 'REJECTED':
        return 'close';
      default:
        return 'help';
    }
  }

  formatTime(time: string): string {
    return time; // Assuming time is already in HH:MM format
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getPagedShifts(): Shift[] {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    return this.myShifts.slice(start, end);
  }

  canRequestSwap(shift: Shift): boolean {
    if (!shift.date) return false;
    const shiftDate = new Date(shift.date);
    const today = new Date();
    const daysDifference = Math.ceil((shiftDate.getTime() - today.getTime()) / (1000 * 3600 * 24));
    
    return shift.status === 'SCHEDULED' && 
           daysDifference >= 2 && // Can only swap shifts at least 2 days in advance
           this.currentUser?.id === shift.employeeId;
  }

  canApproveRejectSwap(request: ShiftSwapRequest): boolean {
    return request.status === 'PENDING' && this.authService.isManager();
  }

  canCancelSwap(request: ShiftSwapRequest): boolean {
    return request.status === 'PENDING' && 
           this.currentUser?.id === request.requesterId;
  }

  getShiftDuration(startTime: string, endTime: string): string {
    const start = new Date(`2000-01-01T${startTime}`);
    const end = new Date(`2000-01-01T${endTime}`);
    const diffMs = end.getTime() - start.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor((diffMs % (1000 * 60 * 60)) / (1000 * 60));
    
    if (diffMinutes === 0) {
      return `${diffHours}h`;
    }
    return `${diffHours}h ${diffMinutes}m`;
  }

  toggleSwapForm(): void {
    this.showSwapForm = !this.showSwapForm;
    if (!this.showSwapForm) {
      this.selectedShiftForSwap = null;
    }
  }

  isManager(): boolean {
    return this.authService.isManager();
  }

  getUpcomingShifts(): Shift[] {
    const today = new Date();
    return this.myShifts.filter(shift => 
      shift.date && new Date(shift.date) >= today && shift.status === 'SCHEDULED'
    ).slice(0, 5);
  }

  getShiftStatusClass(status: string): string {
    switch (status) {
      case 'SCHEDULED':
        return 'scheduled';
      case 'COMPLETED':
        return 'completed';
      case 'CANCELLED':
        return 'cancelled';
      default:
        return 'unknown';
    }
  }
}
