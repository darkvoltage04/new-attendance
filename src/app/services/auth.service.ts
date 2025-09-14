import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject } from 'rxjs';
import { tap } from 'rxjs/operators';

export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  employee: {
    id: number;
    employeeId: string;
    firstName: string;
    lastName: string;
    email: string;
    role: 'EMPLOYEE' | 'MANAGER' | 'HR' | 'ADMIN';
    department: string;
  };
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/auth';
  private currentUserSubject = new BehaviorSubject<any>(null);
  public currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient) {
    // Check for existing token on service initialization
    const token = localStorage.getItem('token');
    const user = localStorage.getItem('currentUser');
    if (token && user) {
      this.currentUserSubject.next(JSON.parse(user));
    }
  }

  login(credentials: LoginRequest): Observable<LoginResponse> {
    // Mock login for development
    const mockResponse: LoginResponse = {
      token: 'mock-jwt-token-' + Math.random().toString(36).substr(2, 9),
      employee: {
        id: 1,
        employeeId: 'EMP001',
        firstName: 'John',
        lastName: 'Doe',
        email: credentials.email,
        role: 'EMPLOYEE',
        department: 'IT'
      }
    };

    // Simulate API delay
    return new Observable(observer => {
      setTimeout(() => {
        localStorage.setItem('token', mockResponse.token);
        localStorage.setItem('currentUser', JSON.stringify(mockResponse.employee));
        this.currentUserSubject.next(mockResponse.employee);
        observer.next(mockResponse);
        observer.complete();
      }, 1000);
    });

    // Uncomment when backend is ready
    // return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials)
    //   .pipe(
    //     tap(response => {
    //       localStorage.setItem('token', response.token);
    //       localStorage.setItem('currentUser', JSON.stringify(response.employee));
    //       this.currentUserSubject.next(response.employee);
    //     })
    //   );
  }

  logout(): void {
    localStorage.removeItem('token');
    localStorage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  getCurrentUser(): any {
    return this.currentUserSubject.value;
  }

  getToken(): string | null {
    return localStorage.getItem('token');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  hasRole(role: string): boolean {
    const user = this.getCurrentUser();
    return user && user.role === role;
  }

  hasAnyRole(roles: string[]): boolean {
    const user = this.getCurrentUser();
    return user && roles.includes(user.role);
  }

  isManager(): boolean {
    return this.hasAnyRole(['MANAGER', 'HR', 'ADMIN']);
  }

  isHR(): boolean {
    return this.hasAnyRole(['HR', 'ADMIN']);
  }

  isAdmin(): boolean {
    return this.hasRole('ADMIN');
  }

  updateCurrentUser(user: any): void {
    this.currentUserSubject.next(user);
    localStorage.setItem('currentUser', JSON.stringify(user));
  }
}
