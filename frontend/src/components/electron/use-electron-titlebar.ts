import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';

export function useElectronTitlebar() {
  const [isMaximized, setIsMaximized] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);

  const menuRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  const windowApi = typeof window !== 'undefined' ? window.electronWindow : undefined;

  useEffect(() => {
    if (!windowApi) return;

    windowApi.isMaximized().then(setIsMaximized);
    const unsubscribe = windowApi.onMaximizedChange(setIsMaximized);
    return unsubscribe;
  }, [windowApi]);

  useEffect(() => {
    if (!isMenuOpen) return;

    const handleOutsideClick = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleOutsideClick);
    document.addEventListener('keydown', handleEscape);
    return () => {
      document.removeEventListener('mousedown', handleOutsideClick);
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isMenuOpen]);

  const toggleMenu = () => {
    setIsMenuOpen((prev) => !prev);
  };

  const goBack = () => navigate(-1);
  const goForward = () => navigate(1);
  const reloadPage = () => window.location.reload();

  const openAbout = () => {
    setIsMenuOpen(false);
    setIsAboutOpen(true);
  };

  const closeAbout = () => {
    setIsAboutOpen(false);
  };

  const minimizeWindow = () => windowApi?.minimize();
  const toggleMaximizeWindow = () => windowApi?.toggleMaximize();
  const closeWindow = () => windowApi?.close();

  return {
    isElectron: Boolean(windowApi),
    isMaximized,
    isMenuOpen,
    isAboutOpen,
    menuRef,
    toggleMenu,
    goBack,
    goForward,
    reloadPage,
    openAbout,
    closeAbout,
    minimizeWindow,
    toggleMaximizeWindow,
    closeWindow,
  };
}
