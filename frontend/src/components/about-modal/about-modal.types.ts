import type { GithubReleaseCheckResult } from '../components/electron/electron-app';

export type ElectronAboutModalProps = {
  open: boolean;
  onClose: () => void;
};

export type ModalCheckState = {
  checking: boolean;
  result: GithubReleaseCheckResult | null;
};

export type UpdateRunState = {
  updating: boolean;
  statusMessage: string | null;
  isError: boolean;
};
