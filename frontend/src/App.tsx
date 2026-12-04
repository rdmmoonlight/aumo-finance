// src/App.tsx
import { ReduxProvider } from '@/components/redux-provider';
import { GoogleOAuthProvider } from '@react-oauth/google';
import { RouterProvider } from 'react-router';
import { router } from './router';

export default function App() {
  const googleClientId = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? '';

  return (
    <GoogleOAuthProvider clientId={googleClientId}>
      <ReduxProvider>
        <RouterProvider router={router} />
      </ReduxProvider>
    </GoogleOAuthProvider>
  );
}
