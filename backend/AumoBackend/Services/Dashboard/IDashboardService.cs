namespace AumoBackend.Services.Dashboard;

using AumoBackend.ViewModels;

public interface IDashboardService
{
    Task<DashboardDataDto> GetDashboardDataAsync(Guid userId, string period);
}
