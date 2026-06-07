# NEC College Complaint Management System

A comprehensive web application for managing student complaints in NEC College, built with React, Node.js, Express, and MongoDB.

## Features

### Student Features
- **Secure Registration**: College email validation (@nec.edu.in) with OTP verification
- **Complaint Submission**: Submit complaints with categories, priority levels, and file attachments
- **Anonymous Complaints**: Option to submit complaints anonymously (for sensitive issues)
- **Complaint Tracking**: Real-time status updates and timeline tracking
- **Feedback System**: Rate and provide feedback on resolved complaints
- **Dashboard**: Overview of submitted complaints and statistics

### Staff/Admin Features
- **Role-based Access**: Separate dashboards for different user roles
- **Complaint Management**: View, assign, and update complaint status
- **Department Filtering**: Staff see only relevant department complaints
- **Analytics Dashboard**: Charts and reports on complaint trends
- **Notification System**: Automated notifications for status updates
- **Export Reports**: Download complaints data as PDF/Excel

### Security Features
- **JWT Authentication**: Secure login system with token-based auth
- **Password Hashing**: bcrypt for secure password storage
- **Email Verification**: OTP-based email verification for registration
- **Role-based Access Control**: Different permissions for students, staff, and admins
- **File Upload Validation**: Secure file handling with type and size restrictions

## Tech Stack

### Frontend
- **React 18**: Modern React with hooks and functional components
- **React Router**: Client-side routing
- **Tailwind CSS**: Utility-first CSS framework for responsive design
- **Axios**: HTTP client for API calls
- **Lucide React**: Modern icon library

### Backend
- **Node.js**: JavaScript runtime
- **Express.js**: Web application framework
- **MongoDB**: NoSQL database with Mongoose ODM
- **JWT**: JSON Web Tokens for authentication
- **bcryptjs**: Password hashing
- **Nodemailer**: Email service for OTP and notifications
- **Multer**: File upload handling
- **Helmet**: Security middleware
- **CORS**: Cross-origin resource sharing

## Installation

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or Atlas)
- npm or yarn

### Backend Setup
```bash
cd backend
npm install
# Create .env file with your configuration
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm start
```

## Environment Variables

Create a `.env` file in the backend directory:

```env
NODE_ENV=development
PORT=5000
MONGO_URI=mongodb://localhost:27017/nec-college-complaints
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRE=7d
EMAIL_SERVICE=gmail
EMAIL_USERNAME=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
EMAIL_FROM=your-email@gmail.com
FRONTEND_URL=http://localhost:3000
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/verify-otp` - Verify OTP
- `GET /api/auth/me` - Get current user

### Complaints
- `GET /api/complaints` - Get complaints (filtered by role)
- `POST /api/complaints` - Create new complaint
- `GET /api/complaints/:id` - Get complaint details
- `PUT /api/complaints/:id/status` - Update complaint status
- `POST /api/complaints/:id/feedback` - Submit feedback
- `GET /api/complaints/analytics` - Get analytics data

### Notifications
- `GET /api/notifications` - Get user notifications
- `PUT /api/notifications/:id/read` - Mark notification as read

## Database Models

### User
- name, email, password, role, department, profile, otp, otpExpire

### Complaint
- title, description, category, priority, status, location, attachments
- student (reference), assignedTo (reference), timeline, feedback, isAnonymous

### Notification
- user (reference), title, message, type, isRead, createdAt

## Deployment

### Backend (Render/Heroku)
```bash
# Set environment variables in deployment platform
NODE_ENV=production
MONGO_URI=your-mongodb-atlas-uri
JWT_SECRET=your-production-jwt-secret
EMAIL_USERNAME=your-production-email
EMAIL_PASSWORD=your-production-email-password
```

### Frontend (Vercel/Netlify)
```bash
npm run build
# Deploy the build folder
```

## Usage

1. **Student Registration**: Students register with college email and verify via OTP
2. **Complaint Submission**: Students can submit complaints with details and attachments
3. **Staff Assignment**: Admins assign complaints to relevant department staff
4. **Status Updates**: Staff update complaint status with comments
5. **Resolution & Feedback**: Students receive notifications and can provide feedback
6. **Analytics**: Admins view reports and analytics on complaint trends

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

This project is licensed under the MIT License.

## Support

For support, email support@nec-college.edu or create an issue in the repository.
