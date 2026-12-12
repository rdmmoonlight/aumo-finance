import { createBrowserRouter, Outlet, type RouteObject } from 'react-router';

import { protectedRoutes } from './routes/protected';
import { publicRoutes } from './routes/public';

function RootLayout() {
  return <Outlet />;
}

const routes: RouteObject[] = [
  {
    element: <RootLayout />,
    children: [...publicRoutes, ...protectedRoutes],
  },
];

export const router = createBrowserRouter(routes);
