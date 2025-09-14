import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, delay } from 'rxjs';
import { AttendanceReport, LeaveReport, AttendanceSummary, LeaveSummary } from '../models/report.model';

@Injectable({
  providedIn: 'root'
})
export class ReportService {
  private apiUrl = 'http://localhost:8080/api/reports';
  private useMockData = true; // Set to false when backend is ready

  constructor(private http: HttpClient) { }

  getAttendanceReports(filters: any): Observable<AttendanceReport[]> {
    if (this.useMockData) {
      const mockReports: AttendanceReport[] = [
        {
          id: 1,
          reportType: 'DAILY',
          startDate: new Date(),
          endDate: new Date(),
          generatedDate: new Date(),
          generatedBy: 1,
          employeeName: 'John Doe',
          data: {
            totalEmployees: 10,
            totalWorkDays: 22,
            averageAttendance: 95,
            totalAbsentDays: 1,
            totalLateDays: 1,
            totalOvertimeHours: 8,
            departmentBreakdown: [],
            employeeDetails: []
          }
        }
      ];
      return of(mockReports).pipe(delay(300));
    }
    return this.http.get<AttendanceReport[]>(`${this.apiUrl}/attendance`);
  }

  getLeaveReports(filters: any): Observable<LeaveReport[]> {
    if (this.useMockData) {
      const mockReports: LeaveReport[] = [
        {
          id: 1,
          reportType: 'LEAVE_USAGE',
          startDate: new Date('2024-01-15'),
          endDate: new Date('2024-01-17'),
          generatedDate: new Date(),
          employeeName: 'John Doe',
          data: {
            totalLeaveRequests: 5,
            approvedRequests: 3,
            rejectedRequests: 1,
            pendingRequests: 1,
            leaveTypeBreakdown: [],
            departmentBreakdown: []
          }
        }
      ];
      return of(mockReports).pipe(delay(300));
    }
    return this.http.get<LeaveReport[]>(`${this.apiUrl}/leave`);
  }

  getShiftReports(filters: any): Observable<any[]> {
    if (this.useMockData) {
      const mockReports = [
        {
          id: 1,
          employeeName: 'John Doe',
          date: new Date(),
          startTime: '09:00',
          endTime: '17:00',
          duration: '8h',
          status: 'SCHEDULED'
        },
        {
          id: 2,
          employeeName: 'Jane Smith',
          date: new Date(),
          startTime: '14:00',
          endTime: '22:00',
          duration: '8h',
          status: 'COMPLETED'
        }
      ];
      return of(mockReports).pipe(delay(300));
    }
    return this.http.get<any[]>(`${this.apiUrl}/shifts`);
  }

  getAttendanceSummary(filters: any): Observable<AttendanceSummary> {
    if (this.useMockData) {
      const mockSummary: AttendanceSummary = {
        totalDays: 22,
        presentDays: 20,
        absentDays: 1,
        lateDays: 1,
        totalWorkHours: 160,
        totalOvertimeHours: 8
      };
      return of(mockSummary).pipe(delay(300));
    }
    return this.http.get<AttendanceSummary>(`${this.apiUrl}/attendance-summary`);
  }

  getLeaveSummary(filters: any): Observable<LeaveSummary> {
    if (this.useMockData) {
      const mockSummary: LeaveSummary = {
        leaveRequests: [],
        leaveBalances: [
          {
            id: 1,
            employeeId: 1,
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
    return this.http.get<LeaveSummary>(`${this.apiUrl}/leave-summary`);
  }

  exportReportByType(reportType: string, filters: any): Observable<Blob> {
    if (this.useMockData) {
      // Create a mock Excel file blob
      const mockData = 'Mock Excel Data';
      const blob = new Blob([mockData], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      return of(blob).pipe(delay(1000));
    }
    return this.http.get(`${this.apiUrl}/export`, { 
      responseType: 'blob' 
    });
  }

  getAttendanceTrends(employeeId: number, months: number): Observable<any[]> {
    const params = new HttpParams().set('months', months.toString());
    return this.http.get<any[]>(`${this.apiUrl}/attendance-trends/${employeeId}`, { params });
  }

  getLeaveTrends(employeeId: number, months: number): Observable<any[]> {
    const params = new HttpParams().set('months', months.toString());
    return this.http.get<any[]>(`${this.apiUrl}/leave-trends/${employeeId}`, { params });
  }

  getDepartmentPerformance(department: string, startDate: Date, endDate: Date): Observable<any> {
    const params = new HttpParams()
      .set('startDate', startDate.toISOString())
      .set('endDate', endDate.toISOString());
    
    return this.http.get<any>(`${this.apiUrl}/department-performance/${department}`, { params });
  }

  exportReportById(reportId: number, format: 'PDF' | 'EXCEL' | 'CSV'): Observable<Blob> {
    const params = new HttpParams().set('format', format);
    return this.http.get(`${this.apiUrl}/export/${reportId}`, { 
      params, 
      responseType: 'blob' 
    });
  }
}
