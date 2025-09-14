export interface Attendance {
  id: number;
  employeeId: number;
  date: Date;
  clockInTime?: Date;
  clockOutTime?: Date;
  workHours?: number;
  status: 'PRESENT' | 'ABSENT' | 'LATE' | 'HALF_DAY';
  notes?: string;
  isOvertime: boolean;
  overtimeHours?: number;
}

export interface AttendanceRecord {
  attendance: Attendance;
  employee: {
    id: number;
    firstName: string;
    lastName: string;
    employeeId: string;
  };
}

export interface AttendanceSummary {
  totalDays: number;
  presentDays: number;
  absentDays: number;
  lateDays: number;
  totalWorkHours: number;
  totalOvertimeHours: number;
}
