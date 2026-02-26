<<<<<<< HEAD
# Student Complaint System
=======
#  Student Complaint System
>>>>>>> dc55b54f54d1f0c17909dafcd6aa8fd98e400b42

An anonymous complaint management system that allows students to submit complaints securely without revealing their identity.

## Features

- **Anonymous Submissions**: Students generate unique tokens to submit complaints anonymously
- **File Upload Support**: Attach images and videos as evidence (up to 5 files, 50MB each)
- **Admin Dashboard**: Review and respond to complaints with status management
- **Student Dashboard**: Generate tokens and track complaint status
- **Real-time Status Tracking**: Check complaint status anytime using your token
- **Secure & Private**: Complete anonymity maintained throughout the process

<<<<<<< HEAD
## Tech Stack
=======
##  Tech Stack
>>>>>>> dc55b54f54d1f0c17909dafcd6aa8fd98e400b42

**Frontend:**
- React 18
- Vite
- React Router DOM
- Axios

**Backend:**
- Node.js
- Express.js
- MongoDB
- JWT Authentication
- Multer (File uploads)

## Local Development

### Prerequisites
- Node.js 18 or higher
- MongoDB installed and running

### Installation

1. **Clone the repository**
```bash
git clone https://github.com/cell-1919/student-complaint-system.git
cd student-complaint-system
```

2. **Setup Backend**
```bash
cd backend
npm install
npm run dev
```

3. **Setup Frontend** (in a new terminal)
```bash
cd frontend
npm install
npm run dev
```

4. **Access the application**
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000


**Change these in production!**

## Project Structure
```
student-complaint-system/
├── backend/              # Express.js backend
│   ├── config/          # Database and app configuration
│   ├── middleware/      # Authentication middleware
│   ├── models/          # MongoDB models
│   ├── routes/          # API routes
│   ├── uploads/         # File upload directory
│   └── server.js        # Entry point
├── frontend/            # React frontend
│   ├── src/
│   │   ├── components/  # Reusable components
│   │   ├── context/     # React context
│   │   ├── hooks/       # Custom hooks
│   │   └── pages/       # Page components
│   └── vite.config.js
└── package.json         # Root package.json
```

## Deployment

This application is deployed on [Render.com](https://render.com)

### Deploy Your Own

1. Push code to GitHub
2. Create account on Render.com
3. Create MongoDB database
4. Create Web Service
5. Set environment variables
6. Deploy!


##  Environment Variables
```env
# Backend (.env)
PORT=5000
NODE_ENV=production
ADMIN_EMAIL=admin@12345
ADMIN_PASSWORD=admin12345
```


<<<<<<< HEAD
## Author
=======
##  Author
>>>>>>> dc55b54f54d1f0c17909dafcd6aa8fd98e400b42

group 3

##  Acknowledgments

- Built with React and Node.js
- Anonymous complaint system concept for educational purposes
