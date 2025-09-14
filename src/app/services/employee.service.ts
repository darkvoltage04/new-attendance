import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, delay } from 'rxjs';
import { Employee, EmployeeProfile } from '../models/employee.model';
import { LeaveBalance } from '../models/leave.model';
import { Shift } from '../models/shift.model';

@Injectable({
  providedIn: 'root'
})
export class EmployeeService {
  private apiUrl = 'http://localhost:8080/api/employees';
  private useMockData = true; // Set to false when backend is ready

  constructor(private http: HttpClient) { }

  getAllEmployees(): Observable<Employee[]> {
    if (this.useMockData) {
      const mockEmployees: Employee[] = [
        {
          id: 1,
          employeeId: 'EMP001',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@company.com',
          phone: '+1-555-0123',
          department: 'IT',
          position: 'Software Developer',
          hireDate: new Date('2022-01-15'),
          managerId: 2,
          isActive: true,
          role: 'EMPLOYEE'
        },
        {
          id: 2,
          employeeId: 'EMP002',
          firstName: 'Jane',
          lastName: 'Smith',
          email: 'jane.smith@company.com',
          phone: '+1-555-0124',
          department: 'IT',
          position: 'Team Lead',
          hireDate: new Date('2021-03-10'),
          isActive: true,
          role: 'MANAGER'
        },
        {
          id: 3,
          employeeId: 'EMP003',
          firstName: 'Mike',
          lastName: 'Johnson',
          email: 'mike.johnson@company.com',
          phone: '+1-555-0125',
          department: 'HR',
          position: 'HR Manager',
          hireDate: new Date('2020-06-01'),
          isActive: true,
          role: 'HR'
        },
        {
          id: 4,
          employeeId: 'EMP004',
          firstName: 'Sarah',
          lastName: 'Wilson',
          email: 'sarah.wilson@company.com',
          phone: '+1-555-0126',
          department: 'Finance',
          position: 'Accountant',
          hireDate: new Date('2022-09-15'),
          managerId: 5,
          isActive: true,
          role: 'EMPLOYEE'
        },
        {
          id: 5,
          employeeId: 'EMP005',
          firstName: 'David',
          lastName: 'Brown',
          email: 'david.brown@company.com',
          phone: '+1-555-0127',
          department: 'Finance',
          position: 'Finance Manager',
          hireDate: new Date('2019-11-20'),
          isActive: true,
          role: 'MANAGER'
        }
      ];
      return of(mockEmployees).pipe(delay(300));
    }
    return this.http.get<Employee[]>(this.apiUrl);
  }

  getEmployeeById(id: number): Observable<Employee> {
    if (this.useMockData) {
      const mockEmployee: Employee = {
        id: id,
        employeeId: 'EMP001',
        firstName: 'John',
        lastName: 'Doe',
        email: 'john.doe@company.com',
        phone: '+1-555-0123',
        department: 'IT',
        position: 'Software Developer',
        hireDate: new Date('2022-01-15'),
        managerId: 2,
        isActive: true,
        role: 'EMPLOYEE'
      };
      return of(mockEmployee).pipe(delay(300));
    }
    return this.http.get<Employee>(`${this.apiUrl}/${id}`);
  }

  getEmployeeProfile(id: number): Observable<EmployeeProfile> {
    if (this.useMockData) {
      const mockProfile: EmployeeProfile = {
        employee: {
          id: id,
          employeeId: 'EMP001',
          firstName: 'John',
          lastName: 'Doe',
          email: 'john.doe@company.com',
          phone: '+1-555-0123',
          department: 'IT',
          position: 'Software Developer',
          hireDate: new Date('2022-01-15'),
          managerId: 2,
          isActive: true,
          role: 'EMPLOYEE'
        },
        leaveBalances: [
          {
            id: 1,
            employeeId: id,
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
        currentShift: {
          id: 1,
          name: 'Day Shift',
          startTime: '09:00',
          endTime: '17:00',
          duration: 8,
          isActive: true,
          description: 'Regular day shift'
        }
      };
      return of(mockProfile).pipe(delay(300));
    }
    return this.http.get<EmployeeProfile>(`${this.apiUrl}/${id}/profile`);
  }

  createEmployee(employee: Partial<Employee>): Observable<Employee> {
    if (this.useMockData) {
      const newEmployee: Employee = {
        id: Math.floor(Math.random() * 1000),
        employeeId: employee.employeeId || 'EMP' + Math.floor(Math.random() * 1000),
        firstName: employee.firstName || '',
        lastName: employee.lastName || '',
        email: employee.email || '',
        phone: employee.phone || '',
        department: employee.department || '',
        position: employee.position || '',
        hireDate: employee.hireDate || new Date(),
        managerId: employee.managerId,
        isActive: employee.isActive !== undefined ? employee.isActive : true,
        role: employee.role || 'EMPLOYEE'
      };
      return of(newEmployee).pipe(delay(500));
    }
    return this.http.post<Employee>(this.apiUrl, employee);
  }

  updateEmployee(id: number, employee: Partial<Employee>): Observable<Employee> {
    if (this.useMockData) {
      const updatedEmployee: Employee = {
        id: id,
        employeeId: employee.employeeId || 'EMP001',
        firstName: employee.firstName || 'John',
        lastName: employee.lastName || 'Doe',
        email: employee.email || 'john.doe@company.com',
        phone: employee.phone || '+1-555-0123',
        department: employee.department || 'IT',
        position: employee.position || 'Software Developer',
        hireDate: employee.hireDate || new Date('2022-01-15'),
        managerId: employee.managerId,
        isActive: employee.isActive !== undefined ? employee.isActive : true,
        role: employee.role || 'EMPLOYEE'
      };
      return of(updatedEmployee).pipe(delay(500));
    }
    return this.http.put<Employee>(`${this.apiUrl}/${id}`, employee);
  }

  deleteEmployee(id: number): Observable<void> {
    if (this.useMockData) {
      return of(void 0).pipe(delay(500));
    }
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }

  getEmployeesByDepartment(department: string): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${this.apiUrl}/department/${department}`);
  }

  searchEmployees(query: string): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${this.apiUrl}/search?q=${query}`);
  }
}
