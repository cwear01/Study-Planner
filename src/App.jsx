import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import ProtectedRoute from './components/ProtectedRoute';
import Navbar from './components/Navbar';
import Login from './pages/Login';
import Register from './pages/Register';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import Calendar from './pages/Calendar';
import StudySessions from './pages/StudySessions';
import Stats from './pages/Stats';

function Layout({ children }) {
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors">
      <Navbar />
      {children}
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/" element={
              <ProtectedRoute><Layout><Dashboard /></Layout></ProtectedRoute>
            } />
            <Route path="/tasks" element={
              <ProtectedRoute><Layout><Tasks /></Layout></ProtectedRoute>
            } />
            <Route path="/calendar" element={
              <ProtectedRoute><Layout><Calendar /></Layout></ProtectedRoute>
            } />
            <Route path="/sessions" element={
              <ProtectedRoute><Layout><StudySessions /></Layout></ProtectedRoute>
            } />
            <Route path="/stats" element={
              <ProtectedRoute><Layout><Stats /></Layout></ProtectedRoute>
            } />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}
