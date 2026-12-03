import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router';
import type { UpdateNotice } from './titlebar-types';

export function useElectronTitlebar() {
  const [isMaximized, setIsMaximized] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isAboutOpen, setIsAboutOpen] = useState(false);
  const [isCheckingUpdate, setIsCheckingUpdate] = useState(false);
  const [updateNotice, setUpdateNotice] = useState<UpdateNotice>(null);

  const menuRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  const windowApi = typeof window !== 'undefined' ? window.electronWindow : undefined;
  const updaterApi = typeof window !== 'undefined' ? window.electronUpdater : undefined;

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

  const handleManualCheckUpdate = async () => {
    if (!updaterApi?.checkForUpdates || isCheckingUpdate) return;

    setIsCheckingUpdate(true);
    setUpdateNotice({ type: 'info', text: 'Memeriksa pembaruan...' });

    try {
      const result = await updaterApi.checkForUpdates();

      if (result?.status === 'up-to-date') {
        setUpdateNotice({
          type: 'success',
          text: result.message || 'Sudah menggunakan versi terbaru.',
        });
      } else if (result?.status === 'error') {
        setUpdateNotice({
          type: 'error',
          text: result.message || 'Gagal memeriksa pembaruan.',
        });
      } else if (result?.status === 'postponed') {
        setUpdateNotice({
          type: 'info',
          text: result.message || 'Pembaruan ditunda.',
        });
      } else if (result?.status === 'installing') {
        setUpdateNotice({
          type: 'info',
          text: result.message || 'Memasang pembaruan...',
        });
      }
    } catch {
      setUpdateNotice({
        type: 'error',
        text: 'Terjadi kesalahan saat menghubungi layanan update.',
      });
    } finally {
      setIsCheckingUpdate(false);
    }
  };

  return {
    isElectron: Boolean(windowApi),
    canCheckUpdate: Boolean(updaterApi?.checkForUpdates),
    isMaximized,
    isMenuOpen,
    isAboutOpen,
    isCheckingUpdate,
    updateNotice,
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
    handleManualCheckUpdate,
  };
}
