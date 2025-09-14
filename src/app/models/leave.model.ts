export interface LeaveRequest {
  id: number;
  employeeId: number;
  leaveType: LeaveType;
  startDate: Date;
  endDate: Date;
  totalDays: number;
  reason: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'CANCELLED';
  appliedDate: Date;
  approvedBy?: number;
  approvedDate?: Date;
  rejectionReason?: string;
  attachments?: string[];
}

export interface LeaveType {
  id: number;
  name: string;
  code: string;
  maxDaysPerYear: number;
  isPaid: boolean;
  requiresApproval: boolean;
  carryForward: boolean;
  description: string;
}

export interface LeaveBalance {
  id: number;
  employeeId: number;
  leaveTypeId: number;
  leaveType: LeaveType;
  totalDays: number;
  usedDays: number;
  remainingDays: number;
  year: number;
}

export interface LeaveSummary {
  leaveRequests: LeaveRequest[];
  leaveBalances: LeaveBalance[];
  totalPendingRequests: number;
  totalApprovedRequests: number;
}
