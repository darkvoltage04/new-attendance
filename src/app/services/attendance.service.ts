import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable, of, delay } from 'rxjs';
import { Attendance, AttendanceRecord, AttendanceSummary } from '../models/attendance.model';

@Injectable({
  providedIn: 'root'
})
export class AttendanceService {
  private apiUrl = 'http://localhost:8080/api/attendance';
  private useMockData = true; // Set to false when backend is ready

  constructor(private http: HttpClient) { }

  clockIn(employeeId: number): Observable<Attendance> {
    if (this.useMockData) {
      const mockAttendance: Attendance = {
        id: Math.floor(Math.random() * 1000),
        employeeId: employeeId,
        date: new Date(),
        clockInTime: new Date(),
        status: 'PRESENT',
        isOvertime: false
      };
      return of(mockAttendance).pipe(delay(500));
    }
    return this.http.post<Attendance>(`${this.apiUrl}/clock-in`, { employeeId });
  }

  clockOut(employeeId: number): Observable<Attendance> {
    if (this.useMockData) {
      const clockInTime = new Date();
      clockInTime.setHours(9, 0, 0, 0);
      const clockOutTime = new Date();
      const workHours = (clockOutTime.getTime() - clockInTime.getTime()) / (1000 * 60 * 60);
      
      const mockAttendance: Attendance = {
        id: Math.floor(Math.random() * 1000),
        employeeId: employeeId,
        date: new Date(),
        clockInTime: clockInTime,
        clockOutTime: clockOutTime,
        workHours: Math.round(workHours * 10) / 10,
        status: 'PRESENT',
        isOvertime: workHours > 8,
        overtimeHours: workHours > 8 ? Math.round((workHours - 8) * 10) / 10 : 0
      };
      return of(mockAttendance).pipe(delay(500));
    }
    return this.http.post<Attendance>(`${this.apiUrl}/clock-out`, { employeeId });
  }

  getTodayAttendance(employeeId: number): Observable<Attendance | null> {
    if (this.useMockData) {
      const today = new Date();
      const mockAttendance: Attendance = {
        id: Math.floor(Math.random() * 1000),
        employeeId: employeeId,
        date: today,
        clockInTime: new Date(today.getFullYear(), today.getMonth(), today.getDate(), 9, 0, 0),
        status: 'PRESENT',
        isOvertime: false
      };
      return of(mockAttendance).pipe(delay(300));
    }
    return this.http.get<Attendance | null>(`${this.apiUrl}/today/${employeeId}`);
  }

  getAttendanceHistory(employeeId: number, startDate: Date, endDate: Date): Observable<AttendanceRecord[]> {
    if (this.useMockData) {
      const mockRecords: AttendanceRecord[] = [];
      const currentDate = new Date(startDate);
      
      while (currentDate <= endDate) {
        if (currentDate.getDay() !== 0 && currentDate.getDay() !== 6) { // Skip weekends
          const clockInTime = new Date(currentDate);
          clockInTime.setHours(9, Math.floor(Math.random() * 30), 0, 0);
          
          const clockOutTime = new Date(currentDate);
          clockOutTime.setHours(17, Math.floor(Math.random() * 60), 0, 0);
          
          const workHours = (clockOutTime.getTime() - clockInTime.getTime()) / (1000 * 60 * 60);
          
          mockRecords.push({
            attendance: {
              id: Math.floor(Math.random() * 1000),
              employeeId: employeeId,
              date: new Date(currentDate),
              clockInTime: clockInTime,
              clockOutTime: clockOutTime,
              workHours: Math.round(workHours * 10) / 10,
              status: 'PRESENT',
              isOvertime: workHours > 8,
              overtimeHours: workHours > 8 ? Math.round((workHours - 8) * 10) / 10 : 0
            },
            employee: {
              id: employeeId,
              firstName: 'John',
              lastName: 'Doe',
              employeeId: 'EMP001'
            }
          });
        }
        currentDate.setDate(currentDate.getDate() + 1);
      }
      
      return of(mockRecords).pipe(delay(500));
    }
    
    const params = new HttpParams()
      .set('startDate', startDate.toISOString())
      .set('endDate', endDate.toISOString());
    
    return this.http.get<AttendanceRecord[]>(`${this.apiUrl}/history/${employeeId}`, { params });
  }

  getAttendanceSummary(employeeId: number, startDate: Date, endDate: Date): Observable<AttendanceSummary> {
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
    
    const params = new HttpParams()
      .set('startDate', startDate.toISOString())
      .set('endDate', endDate.toISOString());
    
    return this.http.get<AttendanceSummary>(`${this.apiUrl}/summary/${employeeId}`, { params });
  }

  getAllAttendance(startDate: Date, endDate: Date): Observable<AttendanceRecord[]> {
    const params = new HttpParams()
      .set('startDate', startDate.toISOString())
      .set('endDate', endDate.toISOString());
    
    return this.http.get<AttendanceRecord[]>(this.apiUrl, { params });
  }

  updateAttendance(id: number, attendance: Partial<Attendance>): Observable<Attendance> {
    return this.http.put<Attendance>(`${this.apiUrl}/${id}`, attendance);
  }

  getDepartmentAttendance(department: string, startDate: Date, endDate: Date): Observable<AttendanceRecord[]> {
    const params = new HttpParams()
      .set('startDate', startDate.toISOString())
      .set('endDate', endDate.toISOString());
    
    return this.http.get<AttendanceRecord[]>(`${this.apiUrl}/department/${department}`, { params });
  }
}
