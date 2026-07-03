import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import { NotificationProvider } from "./context/NotificationContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { RoleRoute } from "./components/RoleRoute";
import { AppLayout } from "./components/AppLayout";
import Login from "./pages/Login";
import Signup from "./pages/Signup";

// Lazy-loaded pages: split into separate chunks, loaded only when visited.
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Patients = lazy(() => import("./pages/Patients"));
const Appointments = lazy(() => import("./pages/Appointments"));

function PageFallback() {
  return <div className="p-6 text-sm text-clinic-slate">Loading page...</div>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <ThemeProvider>
        <AuthProvider>
          <NotificationProvider>
            <BrowserRouter>
              <Routes>
                <Route path="/login" element={<Login />} />
                <Route path="/signup" element={<Signup />} />
                <Route
                  path="/"
                  element={
                    <ProtectedRoute>
                      <AppLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route
                    index
                    element={
                      <RoleRoute roles={["admin", "staff", "doctor"]}>
                        <Suspense fallback={<PageFallback />}>
                          <Dashboard />
                        </Suspense>
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="patients"
                    element={
                      <RoleRoute roles={["admin", "staff"]}>
                        <Suspense fallback={<PageFallback />}>
                          <Patients />
                        </Suspense>
                      </RoleRoute>
                    }
                  />
                  <Route
                    path="appointments"
                    element={
                      <Suspense fallback={<PageFallback />}>
                        <Appointments />
                      </Suspense>
                    }
                  />
                </Route>
              </Routes>
            </BrowserRouter>
          </NotificationProvider>
        </AuthProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}
