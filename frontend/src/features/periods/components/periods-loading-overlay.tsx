import { periodsApi } from '@/features/periods/api/periodsApi';

export function PeriodsLoadingOverlay() {
  const { isLoading } = periodsApi.useGetPeriodsOpenInfoQuery();

  if (!isLoading) return null;

  return (
    <div className="absolute inset-0 z-10 flex items-center justify-center bg-background/50 backdrop-blur-sm">
      <p className="text-sm text-muted-foreground">Memuat periode...</p>
    </div>
  );
}
