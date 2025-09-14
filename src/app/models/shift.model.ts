export interface Shift {
  id: number;
  name: string;
  startTime: string;
  endTime: string;
  duration: number;
  isActive: boolean;
  description?: string;
  employeeId?: number;
  date?: Date;
  status?: 'SCHEDULED' | 'COMPLETED' | 'CANCELLED';
}

export interface ShiftAssignment {
  id: number;
  employeeId: number;
  shiftId: number;
  shift: Shift;
  assignedDate: Date;
  status: 'ASSIGNED' | 'CONFIRMED' | 'SWAPPED' | 'CANCELLED';
  assignedBy: number;
  notes?: string;
}

export interface ShiftSwapRequest {
  id: number;
  requesterId: number;
  targetEmployeeId: number;
  originalShiftId: number;
  requestedShiftId: number;
  swapDate: Date;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  requestedDate: Date;
  approvedBy?: number;
  approvedDate?: Date;
}

export interface ShiftSchedule {
  date: Date;
  shifts: ShiftAssignment[];
  totalEmployees: number;
  coverage: number;
}
