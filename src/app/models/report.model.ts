export interface AttendanceReport {
  id: number;
  reportType: 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'YEARLY';
  startDate: Date;
  endDate: Date;
  generatedDate: Date;
  generatedBy: number;
  data: AttendanceReportData;
  employeeName?: string;
}

export interface AttendanceReportData {
  totalEmployees: number;
  totalWorkDays: number;
  averageAttendance: number;
  totalAbsentDays: number;
  totalLateDays: number;
  totalOvertimeHours: number;
  departmentBreakdown: DepartmentAttendance[];
  employeeDetails: EmployeeAttendanceDetail[];
}

export interface DepartmentAttendance {
  department: string;
  totalEmployees: number;
  averageAttendance: number;
  totalAbsentDays: number;
  totalLateDays: number;
}

export interface EmployeeAttendanceDetail {
  employeeId: number;
  employeeName: string;
  department: string;
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  workHours: number;
  overtimeHours: number;
  attendancePercentage: number;
}

export interface LeaveReport {
  id: number;
  reportType: 'LEAVE_USAGE' | 'LEAVE_BALANCE' | 'LEAVE_TRENDS';
  startDate: Date;
  endDate: Date;
  generatedDate: Date;
  data: LeaveReportData;
  employeeName?: string;
}

export interface LeaveReportData {
  totalLeaveRequests: number;
  approvedRequests: number;
  rejectedRequests: number;
  pendingRequests: number;
  leaveTypeBreakdown: LeaveTypeUsage[];
  departmentBreakdown: DepartmentLeaveUsage[];
}

export interface LeaveTypeUsage {
  leaveType: string;
  totalRequests: number;
  approvedRequests: number;
  totalDays: number;
  averageDays: number;
}

export interface DepartmentLeaveUsage {
  department: string;
  totalRequests: number;
  approvedRequests: number;
  totalDays: number;
  averageDays: number;
}

export interface ShiftReport {
  id: number;
  reportType: 'SHIFT_SCHEDULE' | 'SHIFT_COVERAGE' | 'SHIFT_UTILIZATION';
  startDate: Date;
  endDate: Date;
  generatedDate: Date;
  data: ShiftReportData;
}

export interface ShiftReportData {
  totalShifts: number;
  totalEmployees: number;
  averageCoverage: number;
  shiftTypeBreakdown: ShiftTypeUsage[];
  departmentBreakdown: DepartmentShiftUsage[];
}

export interface ShiftTypeUsage {
  shiftType: string;
  totalShifts: number;
  totalEmployees: number;
  averageCoverage: number;
}

export interface DepartmentShiftUsage {
  department: string;
  totalShifts: number;
  totalEmployees: number;
  averageCoverage: number;
}

// Re-export from other models for convenience
export type { AttendanceSummary } from './attendance.model';
export type { LeaveSummary } from './leave.model';