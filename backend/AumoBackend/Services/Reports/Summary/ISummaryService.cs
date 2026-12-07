namespace AumoBackend.Services.Reports.Summary;

using System.Security.Claims;
using AumoBackend.DTOs.Reports;
using AumoBackend.ViewModels.Reports;

public interface ISummaryService
{
    Task<SummaryDto?> GetSummaryAsync(ClaimsPrincipal userPrincipal);
}
