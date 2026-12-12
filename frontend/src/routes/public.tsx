import type { RouteObject } from 'react-router';

import LandingPage from '#/features/landing/landing-page';
import AuthPage from '@/features/auth/AuthForm';
import LoginPage from '@/features/auth/login-page';
import RegisterPage from '@/features/auth/register-page';

export const publicRoutes: RouteObject[] = [
  {
    path: '/',
    element: <LandingPage />,
  },
  {
    path: '/auth',
    children: [
      { path: 'auth', element: <AuthPage /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'register', element: <RegisterPage /> },
    ],
  },
];
