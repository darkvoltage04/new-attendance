import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { MatSelectModule } from '@angular/material/select';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTabsModule } from '@angular/material/tabs';
import { MatMenuModule } from '@angular/material/menu';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { Subject, takeUntil } from 'rxjs';
import { AuthService } from '../../services/auth.service';
import { EmployeeService } from '../../services/employee.service';
import { Employee, EmployeeProfile } from '../../models/employee.model';

@Component({
  selector: 'app-employees',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    MatCardModule,
    MatButtonModule,
    MatIconModule,
    MatTableModule,
    MatPaginatorModule,
    MatFormFieldModule,
    MatInputModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule,
    MatProgressSpinnerModule,
    MatChipsModule,
    MatTooltipModule,
    MatDialogModule,
    MatTabsModule,
    MatMenuModule,
    MatCheckboxModule
  ],
  templateUrl: './employees.component.html',
  styleUrls: ['./employees.component.css']
})
export class EmployeesComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  currentUser: any = null;
  isLoading = false;
  
  // Data
  employees: Employee[] = [];
  filteredEmployees: Employee[] = [];
  
  // Forms
  employeeForm: FormGroup;
  filterForm: FormGroup;
  
  // Table configuration
  displayedColumns: string[] = ['employeeId', 'name', 'email', 'department', 'position', 'role', 'status', 'actions'];
  
  // Pagination
  totalRecords = 0;
  pageSize = 10;
  pageIndex = 0;
  pageSizeOptions = [5, 10, 25, 50];
  
  // UI state
  showEmployeeForm = false;
  isEditing = false;
  selectedEmployee: Employee | null = null;
  selectedTabIndex = 0;

  constructor(
    private authService: AuthService,
    private employeeService: EmployeeService,
    private fb: FormBuilder,
    private dialog: MatDialog
  ) {
    this.employeeForm = this.fb.group({
      employeeId: ['', Validators.required],
      firstName: ['', Validators.required],
      lastName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      phone: ['', Validators.required],
      department: ['', Validators.required],
      position: ['', Validators.required],
      hireDate: ['', Validators.required],
      managerId: [''],
      role: ['EMPLOYEE', Validators.required],
      isActive: [true]
    });

    this.filterForm = this.fb.group({
      search: [''],
      department: [''],
      role: [''],
      status: ['']
    });
  }

  ngOnInit(): void {
    this.authService.currentUser$
      .pipe(takeUntil(this.destroy$))
      .subscribe(user => {
        this.currentUser = user;
        if (user) {
          this.loadEmployees();
        }
      });

    // Watch for filter changes
    this.filterForm.valueChanges
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.applyFilters();
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  private loadEmployees(): void {
    if (!this.currentUser) return;

    this.isLoading = true;

    this.employeeService.getAllEmployees().subscribe({
      next: (employees) => {
        this.employees = employees;
        this.filteredEmployees = employees;
        this.totalRecords = employees.length;
        this.isLoading = false;
      },
      error: (error) => {
        console.error('Error loading employees:', error);
        this.isLoading = false;
      }
    });
  }

  private applyFilters(): void {
    const filters = this.filterForm.value;
    let filtered = [...this.employees];

    // Search filter
    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(emp => 
        emp.firstName.toLowerCase().includes(searchTerm) ||
        emp.lastName.toLowerCase().includes(searchTerm) ||
        emp.employeeId.toLowerCase().includes(searchTerm) ||
        emp.email.toLowerCase().includes(searchTerm)
      );
    }

    // Department filter
    if (filters.department) {
      filtered = filtered.filter(emp => emp.department === filters.department);
    }

    // Role filter
    if (filters.role) {
      filtered = filtered.filter(emp => emp.role === filters.role);
    }

    // Status filter
    if (filters.status) {
      const isActive = filters.status === 'active';
      filtered = filtered.filter(emp => emp.isActive === isActive);
    }

    this.filteredEmployees = filtered;
    this.totalRecords = filtered.length;
    this.pageIndex = 0;
  }

  addEmployee(): void {
    this.isEditing = false;
    this.selectedEmployee = null;
    this.employeeForm.reset();
    this.employeeForm.patchValue({
      role: 'EMPLOYEE',
      isActive: true
    });
    this.showEmployeeForm = true;
  }

  editEmployee(employee: Employee): void {
    this.isEditing = true;
    this.selectedEmployee = employee;
    this.employeeForm.patchValue({
      employeeId: employee.employeeId,
      firstName: employee.firstName,
      lastName: employee.lastName,
      email: employee.email,
      phone: employee.phone,
      department: employee.department,
      position: employee.position,
      hireDate: employee.hireDate,
      managerId: employee.managerId,
      role: employee.role,
      isActive: employee.isActive
    });
    this.showEmployeeForm = true;
  }

  saveEmployee(): void {
    if (this.employeeForm.valid) {
      const formValue = this.employeeForm.value;
      const employeeData: Partial<Employee> = {
        ...formValue,
        hireDate: new Date(formValue.hireDate)
      };

      if (this.isEditing && this.selectedEmployee) {
        // Update existing employee
        this.employeeService.updateEmployee(this.selectedEmployee.id, employeeData).subscribe({
          next: (employee) => {
            const index = this.employees.findIndex(emp => emp.id === employee.id);
            if (index !== -1) {
              this.employees[index] = employee;
              this.applyFilters();
            }
            this.showEmployeeForm = false;
          },
          error: (error) => {
            console.error('Error updating employee:', error);
          }
        });
      } else {
        // Create new employee
        this.employeeService.createEmployee(employeeData).subscribe({
          next: (employee) => {
            this.employees.unshift(employee);
            this.applyFilters();
            this.showEmployeeForm = false;
          },
          error: (error) => {
            console.error('Error creating employee:', error);
          }
        });
      }
    }
  }

  deleteEmployee(employee: Employee): void {
    if (confirm(`Are you sure you want to delete ${employee.firstName} ${employee.lastName}?`)) {
      this.employeeService.deleteEmployee(employee.id).subscribe({
        next: () => {
          this.employees = this.employees.filter(emp => emp.id !== employee.id);
          this.applyFilters();
        },
        error: (error) => {
          console.error('Error deleting employee:', error);
        }
      });
    }
  }

  toggleEmployeeStatus(employee: Employee): void {
    const updatedEmployee = { ...employee, isActive: !employee.isActive };
    this.employeeService.updateEmployee(employee.id, updatedEmployee).subscribe({
      next: (emp) => {
        const index = this.employees.findIndex(e => e.id === emp.id);
        if (index !== -1) {
          this.employees[index] = emp;
          this.applyFilters();
        }
      },
      error: (error) => {
        console.error('Error updating employee status:', error);
      }
    });
  }

  viewEmployeeProfile(employee: Employee): void {
    // Navigate to employee profile or open in dialog
    console.log('View profile for:', employee);
  }

  onPageChange(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.pageSize = event.pageSize;
  }

  getRoleColor(role: string): string {
    switch (role) {
      case 'ADMIN':
        return 'warn';
      case 'HR':
        return 'accent';
      case 'MANAGER':
        return 'primary';
      case 'EMPLOYEE':
        return 'primary';
      default:
        return 'primary';
    }
  }

  getRoleIcon(role: string): string {
    switch (role) {
      case 'ADMIN':
        return 'admin_panel_settings';
      case 'HR':
        return 'people';
      case 'MANAGER':
        return 'supervisor_account';
      case 'EMPLOYEE':
        return 'person';
      default:
        return 'person';
    }
  }

  getStatusColor(isActive: boolean): string {
    return isActive ? 'primary' : 'warn';
  }

  getStatusText(isActive: boolean): string {
    return isActive ? 'Active' : 'Inactive';
  }

  formatDate(date: Date): string {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  getPagedEmployees(): Employee[] {
    const start = this.pageIndex * this.pageSize;
    const end = start + this.pageSize;
    return this.filteredEmployees.slice(start, end);
  }

  getEmployeeName(employee: Employee): string {
    return `${employee.firstName} ${employee.lastName}`;
  }

  getDepartments(): string[] {
    const departments = [...new Set(this.employees.map(emp => emp.department))];
    return departments.sort();
  }

  getRoles(): string[] {
    return ['EMPLOYEE', 'MANAGER', 'HR', 'ADMIN'];
  }

  cancelForm(): void {
    this.showEmployeeForm = false;
    this.employeeForm.reset();
    this.selectedEmployee = null;
    this.isEditing = false;
  }

  isHR(): boolean {
    return this.authService.isHR();
  }

  isAdmin(): boolean {
    return this.authService.isAdmin();
  }

  canEditEmployee(employee: Employee): boolean {
    // HR and Admin can edit all employees
    if (this.isHR() || this.isAdmin()) {
      return true;
    }
    // Managers can edit their team members
    if (this.authService.isManager() && employee.managerId === this.currentUser?.id) {
      return true;
    }
    return false;
  }

  canDeleteEmployee(employee: Employee): boolean {
    // Only HR and Admin can delete employees
    return this.isHR() || this.isAdmin();
  }

  getManagers(): Employee[] {
    return this.employees.filter(e => e.role === 'MANAGER' && e.isActive);
  }
}
