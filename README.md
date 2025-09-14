# Employee Leave and Attendance Management System

A comprehensive Angular-based web application for managing employee attendance, leave requests, shift scheduling, and reporting. This system provides a complete solution for HR departments and managers to track and manage workforce operations.

## 🚀 Features

### 📊 Dashboard
- Real-time attendance status
- Quick clock-in/clock-out functionality
- Attendance and leave summaries
- Recent activity tracking
- Role-based dashboard views

### ⏰ Attendance Management
- Daily clock-in/clock-out tracking
- Attendance history with filtering
- Overtime calculation
- Late arrival tracking
- Attendance reports and analytics

### 🏖️ Leave Management
- Multiple leave types (Annual, Sick, Personal, Maternity)
- Leave request submission with approval workflow
- Leave balance tracking
- Manager approval/rejection system
- Leave history and reports

### 🔄 Shift Management
- Shift scheduling and assignment
- Shift swap requests
- Manager approval for shift changes
- Shift coverage tracking
- Calendar view for shift schedules

### 👥 Employee Management (HR/Admin)
- Employee profile management
- Department and role assignment
- Employee status management
- Search and filter capabilities
- Bulk operations support

### 📈 Reports & Analytics
- Attendance reports with filtering
- Leave utilization reports
- Shift coverage reports
- Export functionality (Excel/PDF)
- Department-wise analytics

### 👤 Profile Management
- Personal information management
- Password change functionality
- Leave balance overview
- Attendance summary
- Profile customization

## 🛠️ Technology Stack

- **Frontend**: Angular 19 with TypeScript
- **UI Framework**: Angular Material
- **State Management**: RxJS Observables
- **Routing**: Angular Router with Guards
- **Forms**: Reactive Forms with Validation
- **Styling**: CSS3 with Material Design
- **Charts**: Chart.js with ng2-charts
- **Date Handling**: date-fns

## 📋 Prerequisites

- Node.js (v18 or higher)
- npm (v8 or higher)
- Angular CLI (v19 or higher)

## 🚀 Installation & Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd employee-management-system
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   ng serve
   ```

4. **Open your browser**
   Navigate to `http://localhost:4200`

## 🔐 Authentication & Roles

The system supports role-based access control with the following roles:

- **EMPLOYEE**: Basic access to personal attendance, leave requests, and profile
- **MANAGER**: Employee access + team management, leave approvals, shift management
- **HR**: Manager access + employee management, comprehensive reports
- **ADMIN**: Full system access with all administrative privileges

### Mock Login Credentials
For development and testing, use any email and password combination. The system currently uses mock authentication.

## 📱 Responsive Design

The application is fully responsive and optimized for:
- Desktop computers (1200px+)
- Tablets (768px - 1199px)
- Mobile devices (320px - 767px)

## 🎨 UI/UX Features

- **Material Design**: Clean, modern interface following Google's Material Design principles
- **Dark/Light Theme**: Automatic theme switching based on system preferences
- **Accessibility**: WCAG 2.1 compliant with keyboard navigation support
- **Loading States**: Smooth loading indicators and skeleton screens
- **Error Handling**: User-friendly error messages and validation feedback
- **Animations**: Smooth transitions and micro-interactions

## 📊 Data Models

### Employee
- Personal information (name, email, phone)
- Department and position
- Role and permissions
- Manager relationships
- Employment status

### Attendance
- Clock-in/clock-out times
- Work hours calculation
- Overtime tracking
- Status (Present, Late, Absent, Half-day)
- Notes and exceptions

### Leave Request
- Leave type and duration
- Reason and attachments
- Approval workflow
- Status tracking
- Balance updates

### Shift
- Shift definitions and schedules
- Employee assignments
- Swap requests
- Coverage tracking

## 🔧 Configuration

### Environment Setup
Create environment files for different deployment stages:

```typescript
// src/environments/environment.ts
export const environment = {
  production: false,
  apiUrl: 'http://localhost:8080/api',
  mockData: true
};
```

### Service Configuration
All services are configured to use mock data by default. To connect to a real backend:

1. Set `useMockData = false` in service files
2. Update API endpoints in service constructors
3. Configure authentication tokens

## 📁 Project Structure

```
src/
├── app/
│   ├── components/           # Feature components
│   │   ├── attendance/      # Attendance management
│   │   ├── auth/           # Authentication
│   │   ├── dashboard/      # Main dashboard
│   │   ├── employees/      # Employee management
│   │   ├── layout/         # App layout
│   │   ├── leave/          # Leave management
│   │   ├── profile/        # User profile
│   │   ├── reports/        # Reports & analytics
│   │   └── shifts/         # Shift management
│   ├── guards/             # Route guards
│   ├── models/             # TypeScript interfaces
│   ├── services/           # Business logic services
│   └── shared/             # Shared utilities
├── assets/                 # Static assets
└── styles/                 # Global styles
```

## 🧪 Testing

### Unit Tests
```bash
ng test
```

### E2E Tests
```bash
ng e2e
```

### Code Coverage
```bash
ng test --code-coverage
```

## 🚀 Deployment

### Production Build
```bash
ng build --configuration production
```

### Docker Deployment
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npm run build
EXPOSE 4200
CMD ["npm", "start"]
```

## 📈 Performance Optimization

- **Lazy Loading**: Components are loaded on-demand
- **OnPush Strategy**: Optimized change detection
- **Virtual Scrolling**: For large data sets
- **Image Optimization**: Compressed and responsive images
- **Bundle Splitting**: Optimized bundle sizes

## 🔒 Security Features

- **Route Guards**: Protected routes based on authentication and roles
- **Input Validation**: Client-side and server-side validation
- **XSS Protection**: Sanitized user inputs
- **CSRF Protection**: Token-based request validation
- **Secure Headers**: Security headers configuration

## 🐛 Troubleshooting

### Common Issues

1. **Build Errors**: Ensure all dependencies are installed
2. **Routing Issues**: Check route configurations and guards
3. **Styling Problems**: Verify Angular Material imports
4. **API Errors**: Check service configurations and endpoints

### Debug Mode
Enable debug mode in development:
```typescript
// In environment.ts
export const environment = {
  debug: true,
  // ... other config
};
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests for new functionality
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🆘 Support

For support and questions:
- Create an issue in the repository
- Check the documentation
- Review the troubleshooting section

## 🔮 Future Enhancements

- **Mobile App**: React Native or Flutter mobile application
- **Advanced Analytics**: Machine learning insights
- **Integration**: Third-party HR systems integration
- **Notifications**: Real-time push notifications
- **Multi-language**: Internationalization support
- **Advanced Reporting**: Custom report builder

---

**Built with ❤️ using Angular and Material Design**