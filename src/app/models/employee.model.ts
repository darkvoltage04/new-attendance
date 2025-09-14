import { LeaveBalance } from './leave.model';
import { Shift } from './shift.model';

export interface Employee {
  id: number;
  employeeId: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  department: string;
  position: string;
  hireDate: Date;
  managerId?: number;
  isActive: boolean;
  role: 'EMPLOYEE' | 'MANAGER' | 'HR' | 'ADMIN';
}

export interface EmployeeProfile {
  employee: Employee;
  leaveBalances: LeaveBalance[];
  currentShift?: Shift;
}
