export type AboutModalProps = {
  open: boolean;
  onClose: () => void;
};

export type AboutStatusState = {
  checking?: boolean;
  statusMessage?: string | null;
  isError?: boolean;
};
