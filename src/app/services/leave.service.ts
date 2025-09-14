import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, delay } from 'rxjs';
import { LeaveRequest, LeaveType, LeaveBalance, LeaveSummary } from '../models/leave.model';

@Injectable({
  providedIn: 'root'
})
export class LeaveService {
  private apiUrl = 'http://localhost:8080/api/leave';
  private useMockData = true; // Set to false when backend is ready

  constructor(private http: HttpClient) { }

  getLeaveTypes(): Observable<LeaveType[]> {
    if (this.useMockData) {
      const mockLeaveTypes: LeaveType[] = [
        {
          id: 1,
          name: 'Annual Leave',
          code: 'AL',
          maxDaysPerYear: 21,
          isPaid: true,
          requiresApproval: true,
          carryForward: true,
          description: 'Annual vacation leave'
        },
        {
          id: 2,
          name: 'Sick Leave',
          code: 'SL',
          maxDaysPerYear: 12,
          isPaid: true,
          requiresApproval: false,
          carryForward: false,
          description: 'Medical leave for illness'
        },
        {
          id: 3,
          name: 'Personal Leave',
          code: 'PL',
          maxDaysPerYear: 5,
          isPaid: false,
          requiresApproval: true,
          carryForward: false,
          description: 'Personal time off'
        },
        {
          id: 4,
          name: 'Maternity Leave',
          code: 'ML',
          maxDaysPerYear: 90,
          isPaid: true,
          requiresApproval: true,
          carryForward: false,
          description: 'Maternity leave'
        }
      ];
      return of(mockLeaveTypes).pipe(delay(300));
    }
    return this.http.get<LeaveType[]>(`${this.apiUrl}/types`);
  }

  getLeaveBalances(employeeId: number): Observable<LeaveBalance[]> {
    if (this.useMockData) {
      const mockBalances: LeaveBalance[] = [
        {
          id: 1,
          employeeId: employeeId,
          leaveTypeId: 1,
          leaveType: {
            id: 1,
            name: 'Annual Leave',
            code: 'AL',
            maxDaysPerYear: 21,
            isPaid: true,
            requiresApproval: true,
            carryForward: true,
            description: 'Annual vacation leave'
          },
          totalDays: 21,
          usedDays: 5,
          remainingDays: 16,
          year: new Date().getFullYear()
        },
        {
          id: 2,
          employeeId: employeeId,
          leaveTypeId: 2,
          leaveType: {
            id: 2,
            name: 'Sick Leave',
            code: 'SL',
            maxDaysPerYear: 12,
            isPaid: true,
            requiresApproval: false,
            carryForward: false,
            description: 'Medical leave for illness'
          },
          totalDays: 12,
          usedDays: 2,
          remainingDays: 10,
          year: new Date().getFullYear()
        }
      ];
      return of(mockBalances).pipe(delay(300));
    }
    return this.http.get<LeaveBalance[]>(`${this.apiUrl}/balance/${employeeId}`);
  }

  submitLeaveRequest(leaveRequest: Partial<LeaveRequest>): Observable<LeaveRequest> {
    if (this.useMockData) {
      const mockRequest: LeaveRequest = {
        id: Math.floor(Math.random() * 1000),
        employeeId: leaveRequest.employeeId!,
        leaveType: leaveRequest.leaveType!,
        startDate: leaveRequest.startDate!,
        endDate: leaveRequest.endDate!,
        totalDays: leaveRequest.totalDays || 1,
        reason: leaveRequest.reason!,
        status: 'PENDING',
        appliedDate: new Date()
      };
      return of(mockRequest).pipe(delay(500));
    }
    return this.http.post<LeaveRequest>(`${this.apiUrl}/request`, leaveRequest);
  }

  getLeaveRequests(employeeId: number): Observable<LeaveRequest[]> {
    if (this.useMockData) {
      const mockRequests: LeaveRequest[] = [
        {
          id: 1,
          employeeId: employeeId,
          leaveType: {
            id: 1,
            name: 'Annual Leave',
            code: 'AL',
            maxDaysPerYear: 21,
            isPaid: true,
            requiresApproval: true,
            carryForward: true,
            description: 'Annual vacation leave'
          },
          startDate: new Date('2024-01-15'),
          endDate: new Date('2024-01-17'),
          totalDays: 3,
          reason: 'Family vacation',
          status: 'APPROVED',
          appliedDate: new Date('2024-01-10'),
          approvedBy: 2,
          approvedDate: new Date('2024-01-11')
        },
        {
          id: 2,
          employeeId: employeeId,
          leaveType: {
            id: 2,
            name: 'Sick Leave',
            code: 'SL',
            maxDaysPerYear: 12,
            isPaid: true,
            requiresApproval: false,
            carryForward: false,
            description: 'Medical leave for illness'
          },
          startDate: new Date('2024-02-01'),
          endDate: new Date('2024-02-01'),
          totalDays: 1,
          reason: 'Doctor appointment',
          status: 'PENDING',
          appliedDate: new Date('2024-01-30')
        }
      ];
      return of(mockRequests).pipe(delay(300));
    }
    return this.http.get<LeaveRequest[]>(`${this.apiUrl}/requests/${employeeId}`);
  }

  getLeaveSummary(employeeId: number): Observable<LeaveSummary> {
    if (this.useMockData) {
      const mockSummary: LeaveSummary = {
        leaveRequests: [],
        leaveBalances: [
          {
            id: 1,
            employeeId: employeeId,
            leaveTypeId: 1,
            leaveType: {
              id: 1,
              name: 'Annual Leave',
              code: 'AL',
              maxDaysPerYear: 21,
              isPaid: true,
              requiresApproval: true,
              carryForward: true,
              description: 'Annual vacation leave'
            },
            totalDays: 21,
            usedDays: 5,
            remainingDays: 16,
            year: new Date().getFullYear()
          }
        ],
        totalPendingRequests: 1,
        totalApprovedRequests: 3
      };
      return of(mockSummary).pipe(delay(300));
    }
    return this.http.get<LeaveSummary>(`${this.apiUrl}/summary/${employeeId}`);
  }

  // Manager/HR functions
  getPendingLeaveRequests(): Observable<LeaveRequest[]> {
    if (this.useMockData) {
      const mockPendingRequests: LeaveRequest[] = [
        {
          id: 3,
          employeeId: 2,
          leaveType: {
            id: 1,
            name: 'Annual Leave',
            code: 'AL',
            maxDaysPerYear: 21,
            isPaid: true,
            requiresApproval: true,
            carryForward: true,
            description: 'Annual vacation leave'
          },
          startDate: new Date('2024-02-15'),
          endDate: new Date('2024-02-16'),
          totalDays: 2,
          reason: 'Personal matters',
          status: 'PENDING',
          appliedDate: new Date('2024-02-01')
        }
      ];
      return of(mockPendingRequests).pipe(delay(300));
    }
    return this.http.get<LeaveRequest[]>(`${this.apiUrl}/pending`);
  }

  approveLeaveRequest(requestId: number): Observable<LeaveRequest> {
    if (this.useMockData) {
      const mockRequest: LeaveRequest = {
        id: requestId,
        employeeId: 2,
        leaveType: {
          id: 1,
          name: 'Annual Leave',
          code: 'AL',
          maxDaysPerYear: 21,
          isPaid: true,
          requiresApproval: true,
          carryForward: true,
          description: 'Annual vacation leave'
        },
        startDate: new Date('2024-02-15'),
        endDate: new Date('2024-02-16'),
        totalDays: 2,
        reason: 'Personal matters',
        status: 'APPROVED',
        appliedDate: new Date('2024-02-01'),
        approvedBy: 1,
        approvedDate: new Date()
      };
      return of(mockRequest).pipe(delay(500));
    }
    return this.http.put<LeaveRequest>(`${this.apiUrl}/approve/${requestId}`, {});
  }

  rejectLeaveRequest(requestId: number, reason: string): Observable<LeaveRequest> {
    if (this.useMockData) {
      const mockRequest: LeaveRequest = {
        id: requestId,
        employeeId: 2,
        leaveType: {
          id: 1,
          name: 'Annual Leave',
          code: 'AL',
          maxDaysPerYear: 21,
          isPaid: true,
          requiresApproval: true,
          carryForward: true,
          description: 'Annual vacation leave'
        },
        startDate: new Date('2024-02-15'),
        endDate: new Date('2024-02-16'),
        totalDays: 2,
        reason: 'Personal matters',
        status: 'REJECTED',
        appliedDate: new Date('2024-02-01'),
        approvedBy: 1,
        approvedDate: new Date(),
        rejectionReason: reason
      };
      return of(mockRequest).pipe(delay(500));
    }
    return this.http.put<LeaveRequest>(`${this.apiUrl}/reject/${requestId}`, { 
      rejectionReason: reason
    });
  }

  getAllLeaveRequests(startDate: Date, endDate: Date): Observable<LeaveRequest[]> {
    const params = new HttpParams()
      .set('startDate', startDate.toISOString())
      .set('endDate', endDate.toISOString());
    
    return this.http.get<LeaveRequest[]>(`${this.apiUrl}/all`, { params });
  }

  cancelLeaveRequest(requestId: number): Observable<LeaveRequest> {
    if (this.useMockData) {
      const mockRequest: LeaveRequest = {
        id: requestId,
        employeeId: 1,
        leaveType: {
          id: 1,
          name: 'Annual Leave',
          code: 'AL',
          maxDaysPerYear: 21,
          isPaid: true,
          requiresApproval: true,
          carryForward: true,
          description: 'Annual vacation leave'
        },
        startDate: new Date('2024-02-15'),
        endDate: new Date('2024-02-16'),
        totalDays: 2,
        reason: 'Personal matters',
        status: 'CANCELLED',
        appliedDate: new Date('2024-02-01')
      };
      return of(mockRequest).pipe(delay(500));
    }
    return this.http.put<LeaveRequest>(`${this.apiUrl}/cancel/${requestId}`, {});
  }

  updateLeaveBalance(employeeId: number, leaveTypeId: number, days: number): Observable<LeaveBalance> {
    return this.http.put<LeaveBalance>(`${this.apiUrl}/balance/${employeeId}/${leaveTypeId}`, { days });
  }
}
