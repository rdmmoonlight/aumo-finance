namespace AumoBackend.Services.Periods;

using System.Globalization;
using AumoBackend.Domain;
using AumoBackend.DTOs;
using AumoBackend.Models;
using Microsoft.EntityFrameworkCore;

public partial class PeriodsService
{
    public async Task<CreatePeriodResult> CreatePeriodAsync(Guid userId, CreatePeriodRequest request)
    {
        var startDate = DateTime.SpecifyKind(new DateTime(request.Year, request.Month, 1), DateTimeKind.Utc);
        var endDate = startDate.AddMonths(1).AddDays(-1);
        var periodName = startDate.ToString("MMMM yyyy", CultureInfo.InvariantCulture);
        var isLoadExisting = request.SetupMode == CreatePeriodRequest.ModeLoadExisting;

        var strategy = this.db.Database.CreateExecutionStrategy();

        try
        {
            // Pre-step (di luar transaksi pembuatan periode). SelectPeriodAsync memakai
            // transaksi dan execution strategy sendiri (RefreshGeneralLedgersAsync), sehingga
            // tidak boleh dipanggil di dalam transaksi di bawah.
            if (await this.db.Periods.AnyAsync(p => p.UserId == userId && p.StartDate == startDate))
            {
                return Fail($"Period {periodName} already exists.");
            }

            var previous = await this.db.Periods
                .AsNoTracking()
                .Where(p => p.UserId == userId && p.StartDate < startDate)
                .OrderByDescending(p => p.StartDate)
                .FirstOrDefaultAsync();

            // Periode sebelumnya wajib ditutup dulu sebelum periode baru dibuka.
            try
            {
                PeriodRules.EnsurePreviousClosed(previous is null ? null : ToRange(previous), periodName);
            }
            catch (DomainRuleViolation ex)
            {
                return Fail(ex.Message);
            }

            // Saldo Awal dihitung dari tabel sumber. Pilih periode sebelumnya terlebih dahulu
            // supaya IsSelected berpindah ke sana dan datanya dipulihkan dari arsip.
            if (isLoadExisting && previous != null)
            {
                var selected = await this.SelectPeriodAsync(userId, previous.Id);
                if (selected is not { Success: true })
                {
                    return Fail($"Failed to load the data of {previous.PeriodName}. The new period was not opened.");
                }
            }

            return await strategy.ExecuteAsync(async () =>
            {
                this.db.ChangeTracker.Clear();

                await using var transaction = await this.db.Database.BeginTransactionAsync();

                var periodExists = await this.db.Periods.AnyAsync(p => p.UserId == userId && p.StartDate == startDate);
                if (periodExists)
                {
                    return Fail($"Period {periodName} already exists.");
                }

                var result = isLoadExisting
                    ? await this.CreatePeriodFromExistingAsync(userId, periodName, startDate, endDate, request)
                    : await this.CreatePeriodWithNewAccountsAsync(userId, periodName, startDate, endDate, request);

                if (!result.Success)
                {
                    return result;
                }

                await transaction.CommitAsync();
                return result;
            });
        }
        catch (Exception ex)
        {
            return new CreatePeriodResult
            {
                Success = false,
                IsServerError = true,
                Message = $"Failed to open period: {ex.InnerException?.Message ?? ex.Message}",
            };
        }

        static CreatePeriodResult Fail(string message) => new() { Success = false, Message = message };
    }
}
