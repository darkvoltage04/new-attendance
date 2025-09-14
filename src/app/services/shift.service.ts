import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, delay } from 'rxjs';
import { Shift, ShiftAssignment, ShiftSwapRequest, ShiftSchedule } from '../models/shift.model';

@Injectable({
  providedIn: 'root'
})
export class ShiftService {
  private apiUrl = 'http://localhost:8080/api/shifts';
  private useMockData = true; // Set to false when backend is ready

  constructor(private http: HttpClient) { }

  getAllShifts(): Observable<Shift[]> {
    if (this.useMockData) {
      const mockShifts: Shift[] = [
        {
          id: 1,
          name: 'Morning Shift',
          startTime: '09:00',
          endTime: '17:00',
          duration: 8,
          isActive: true,
          description: 'Standard morning shift'
        },
        {
          id: 2,
          name: 'Afternoon Shift',
          startTime: '14:00',
          endTime: '22:00',
          duration: 8,
          isActive: true,
          description: 'Standard afternoon shift'
        }
      ];
      return of(mockShifts).pipe(delay(300));
    }
    return this.http.get<Shift[]>(this.apiUrl);
  }

  getMyShifts(employeeId: number): Observable<Shift[]> {
    if (this.useMockData) {
      const mockShifts: Shift[] = [
        {
          id: 1,
          name: 'Morning Shift',
          employeeId: employeeId,
          date: new Date(),
          startTime: '09:00',
          endTime: '17:00',
          duration: 8,
          isActive: true,
          status: 'SCHEDULED'
        },
        {
          id: 2,
          name: 'Morning Shift',
          employeeId: employeeId,
          date: new Date(Date.now() + 24 * 60 * 60 * 1000),
          startTime: '09:00',
          endTime: '17:00',
          duration: 8,
          isActive: true,
          status: 'SCHEDULED'
        },
        {
          id: 3,
          name: 'Afternoon Shift',
          employeeId: employeeId,
          date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
          startTime: '14:00',
          endTime: '22:00',
          duration: 8,
          isActive: true,
          status: 'SCHEDULED'
        }
      ];
      return of(mockShifts).pipe(delay(300));
    }
    return this.http.get<Shift[]>(`${this.apiUrl}/employee/${employeeId}`);
  }

  getAvailableShifts(): Observable<Shift[]> {
    if (this.useMockData) {
      const mockShifts: Shift[] = [
        {
          id: 4,
          name: 'Morning Shift',
          employeeId: 2,
          date: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
          startTime: '09:00',
          endTime: '17:00',
          duration: 8,
          isActive: true,
          status: 'SCHEDULED'
        },
        {
          id: 5,
          name: 'Afternoon Shift',
          employeeId: 3,
          date: new Date(Date.now() + 4 * 24 * 60 * 60 * 1000),
          startTime: '14:00',
          endTime: '22:00',
          duration: 8,
          isActive: true,
          status: 'SCHEDULED'
        }
      ];
      return of(mockShifts).pipe(delay(300));
    }
    return this.http.get<Shift[]>(`${this.apiUrl}/available`);
  }

  createShift(shift: Partial<Shift>): Observable<Shift> {
    if (this.useMockData) {
      const newShift: Shift = {
        id: Math.floor(Math.random() * 1000),
        name: shift.name || 'New Shift',
        startTime: shift.startTime || '09:00',
        endTime: shift.endTime || '17:00',
        duration: shift.duration || 8,
        isActive: true,
        description: shift.description
      };
      return of(newShift).pipe(delay(500));
    }
    return this.http.post<Shift>(this.apiUrl, shift);
  }

  updateShift(id: number, shift: Partial<Shift>): Observable<Shift> {
    if (this.useMockData) {
      const updatedShift: Shift = {
        id,
        name: shift.name || 'Updated Shift',
        startTime: shift.startTime || '09:00',
        endTime: shift.endTime || '17:00',
        duration: shift.duration || 8,
        isActive: shift.isActive !== undefined ? shift.isActive : true,
        description: shift.description
      };
      return of(updatedShift).pipe(delay(500));
    }
    return this.http.put<Shift>(`${this.apiUrl}/${id}`, shift);
  }

  deleteShift(id: number): Observable<void> {
    if (this.useMockData) {
      return of(void 0).pipe(delay(500));
    }
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  assignShift(assignment: Partial<ShiftAssignment>): Observable<ShiftAssignment> {
    if (this.useMockData) {
      const newAssignment: ShiftAssignment = {
        id: Math.floor(Math.random() * 1000),
        employeeId: assignment.employeeId!,
        shiftId: assignment.shiftId!,
        shift: assignment.shift!,
        assignedDate: assignment.assignedDate || new Date(),
        status: 'ASSIGNED',
        assignedBy: assignment.assignedBy || 1
      };
      return of(newAssignment).pipe(delay(500));
    }
    return this.http.post<ShiftAssignment>(`${this.apiUrl}/assign`, assignment);
  }

  getEmployeeShifts(employeeId: number, startDate: Date, endDate: Date): Observable<ShiftAssignment[]> {
    const params = new HttpParams()
      .set('startDate', startDate.toISOString())
      .set('endDate', endDate.toISOString());
    
    return this.http.get<ShiftAssignment[]>(`${this.apiUrl}/employee/${employeeId}`, { params });
  }

  getShiftSchedule(date: Date): Observable<ShiftSchedule> {
    const params = new HttpParams().set('date', date.toISOString());
    return this.http.get<ShiftSchedule>(`${this.apiUrl}/schedule`, { params });
  }

  requestShiftSwap(swapRequest: Partial<ShiftSwapRequest>): Observable<ShiftSwapRequest> {
    if (this.useMockData) {
      const mockSwapRequest: ShiftSwapRequest = {
        id: Math.floor(Math.random() * 1000),
        requesterId: swapRequest.requesterId!,
        targetEmployeeId: 2,
        originalShiftId: swapRequest.originalShiftId!,
        requestedShiftId: swapRequest.requestedShiftId!,
        swapDate: new Date(),
        reason: swapRequest.reason!,
        status: 'PENDING',
        requestedDate: new Date()
      };
      return of(mockSwapRequest).pipe(delay(500));
    }
    return this.http.post<ShiftSwapRequest>(`${this.apiUrl}/swap-request`, swapRequest);
  }

  getShiftSwapRequests(employeeId: number): Observable<ShiftSwapRequest[]> {
    if (this.useMockData) {
      const mockSwapRequests: ShiftSwapRequest[] = [
        {
          id: 1,
          requesterId: employeeId,
          targetEmployeeId: 2,
          originalShiftId: 1,
          requestedShiftId: 2,
          swapDate: new Date(),
          reason: 'Personal appointment',
          status: 'PENDING',
          requestedDate: new Date()
        }
      ];
      return of(mockSwapRequests).pipe(delay(300));
    }
    return this.http.get<ShiftSwapRequest[]>(`${this.apiUrl}/swap-requests/${employeeId}`);
  }

  getPendingSwapRequests(): Observable<ShiftSwapRequest[]> {
    if (this.useMockData) {
      const mockPendingRequests: ShiftSwapRequest[] = [
        {
          id: 1,
          requesterId: 1,
          targetEmployeeId: 2,
          originalShiftId: 1,
          requestedShiftId: 2,
          swapDate: new Date(),
          reason: 'Personal appointment',
          status: 'PENDING',
          requestedDate: new Date()
        }
      ];
      return of(mockPendingRequests).pipe(delay(300));
    }
    return this.http.get<ShiftSwapRequest[]>(`${this.apiUrl}/swap-requests/pending`);
  }

  approveShiftSwap(requestId: number): Observable<ShiftSwapRequest> {
    if (this.useMockData) {
      const mockApprovedRequest: ShiftSwapRequest = {
        id: requestId,
        requesterId: 1,
        targetEmployeeId: 2,
        originalShiftId: 1,
        requestedShiftId: 2,
        swapDate: new Date(),
        reason: 'Personal appointment',
        status: 'APPROVED',
        requestedDate: new Date(),
        approvedBy: 1,
        approvedDate: new Date()
      };
      return of(mockApprovedRequest).pipe(delay(500));
    }
    return this.http.put<ShiftSwapRequest>(`${this.apiUrl}/swap-approve/${requestId}`, {});
  }

  rejectShiftSwap(requestId: number, reason: string): Observable<ShiftSwapRequest> {
    if (this.useMockData) {
      const mockRejectedRequest: ShiftSwapRequest = {
        id: requestId,
        requesterId: 1,
        targetEmployeeId: 2,
        originalShiftId: 1,
        requestedShiftId: 2,
        swapDate: new Date(),
        reason: 'Personal appointment',
        status: 'REJECTED',
        requestedDate: new Date(),
        approvedBy: 1,
        approvedDate: new Date()
      };
      return of(mockRejectedRequest).pipe(delay(500));
    }
    return this.http.put<ShiftSwapRequest>(`${this.apiUrl}/swap-reject/${requestId}`, { reason });
  }

  cancelShiftSwap(requestId: number): Observable<ShiftSwapRequest> {
    if (this.useMockData) {
      const mockCancelledRequest: ShiftSwapRequest = {
        id: requestId,
        requesterId: 1,
        targetEmployeeId: 2,
        originalShiftId: 1,
        requestedShiftId: 2,
        swapDate: new Date(),
        reason: 'Personal appointment',
        status: 'REJECTED',
        requestedDate: new Date()
      };
      return of(mockCancelledRequest).pipe(delay(500));
    }
    return this.http.put<ShiftSwapRequest>(`${this.apiUrl}/swap-cancel/${requestId}`, {});
  }

  getDepartmentShifts(department: string, date: Date): Observable<ShiftAssignment[]> {
    const params = new HttpParams().set('date', date.toISOString());
    return this.http.get<ShiftAssignment[]>(`${this.apiUrl}/department/${department}`, { params });
  }
}