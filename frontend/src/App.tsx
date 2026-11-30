// src/App.tsx
import { GoogleOAuthProvider } from '@react-oauth/google';
import { ReduxProvider } from '@/components/redux-provider';
import { ThemeProvider } from '@/components/theme-provider';
import { RouterProvider } from 'react-router';
import { router } from './router';

export default function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '';

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <ReduxProvider>
          <RouterProvider router={router} />
        </ReduxProvider>
      </ThemeProvider>
    </GoogleOAuthProvider>
  );
}
