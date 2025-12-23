import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from '@/components/Layout/MainLayout';
import Login from '@/pages/Login/Login';
import ShipmentsPage from '@/pages/Shipments/ShipmentsPage';
import UsersPage from '@/pages/Users/UsersPage';
import { getAdminKey } from '@/services/http';

// 路由守卫：检查是否已登录
const ProtectedRoute = ({ children }: { children: React.ReactElement }) => {
  const adminKey = getAdminKey();
  if (!adminKey) {
    return <Navigate to="/login" replace />;
  }
  return children;
};

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <Login />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <MainLayout />
      </ProtectedRoute>
    ),
    children: [
      {
        index: true,
        element: <Navigate to="/shipments" replace />,
      },
      {
        path: 'shipments',
        element: <ShipmentsPage />,
      },
      {
        path: 'users',
        element: <UsersPage />,
      },
    ],
  },
],
{ basename: "/15ducheng-admin" },
);

