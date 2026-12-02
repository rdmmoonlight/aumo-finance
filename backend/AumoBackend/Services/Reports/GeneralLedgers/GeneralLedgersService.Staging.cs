namespace AumoBackend.Services.Reports.GeneralLedgers;

using AumoBackend.Data;
using AumoBackend.Domain;
using AumoBackend.Helpers;
using Microsoft.EntityFrameworkCore;

public partial class GeneralLedgersService
{
    private readonly AppDbContext db;

    public GeneralLedgersService(AppDbContext db) => this.db = db;

    private async Task<bool> IsLedgerStaleAsync(Guid userId, Models.Period period)
    {
        var start = DateTime.SpecifyKind(period.StartDate.Date, DateTimeKind.Utc);
        var end = DateTime.SpecifyKind(period.EndDate.Date.AddDays(1).AddTicks(-1), DateTimeKind.Utc);

        // Hitung total baris jurnal transaksi yang ada di periode ini
        int totalJournalLines = await this.db.GeneralJournals.AsNoTracking()
            .CountAsync(l => l.UserId == userId && l.EntryDate >= start && l.EntryDate <= end);

        // Hitung total baris di staging ledger
        int permanentCount = await this.db.GeneralLedgerPermanentAccounts.AsNoTracking().CountAsync(x => x.UserId == userId && x.PeriodId == period.Id);
        int temporaryCount = await this.db.GeneralLedgerTemporaryAccounts.AsNoTracking().CountAsync(x => x.UserId == userId && x.PeriodId == period.Id);

        // Jika jumlah total record tidak sama, berarti data berubah / ada transaksi baru / terhapus
        if (totalJournalLines != (permanentCount + temporaryCount))
        {
            return true;
        }

        return false;
    }

    private Task<bool> HasStagingDataAsync(Guid userId, int periodId, bool isPermanent)
    {
        if (isPermanent)
        {
            return this.db.GeneralLedgerPermanentAccounts.AsNoTracking().AnyAsync(x => x.UserId == userId && x.PeriodId == periodId);
        }

        return this.db.GeneralLedgerTemporaryAccounts.AsNoTracking().AnyAsync(x => x.UserId == userId && x.PeriodId == periodId);
    }

    private async Task<Models.Period?> ResolveSelectedPeriodAsync(Guid userId)
    {
        var p = await this.db.Periods.AsNoTracking().FirstOrDefaultAsync(x => x.UserId == userId && x.IsSelected);
        if (p != null)
        {
            return p;
        }

        var helper = await SelectedPeriodHelper.GetSelectedPeriodAsync(this.db, userId);
        if (helper == null)
        {
            return null;
        }

        return await this.db.Periods.AsNoTracking().FirstOrDefaultAsync(x => x.Id == helper.Id && x.UserId == userId);
    }

    internal static bool IsDebitNormal(string? type) =>
        AccountType.IsDebitNormal(AccountType.Normalize(type));

    private async Task ClearLedgerDataForPeriodAsync(Guid userId, int periodId)
    {
        await this.db.GeneralLedgerPermanentAccounts
            .Where(x => x.UserId == userId && x.PeriodId == periodId)
            .ExecuteDeleteAsync();

        await this.db.GeneralLedgerTemporaryAccounts
            .Where(x => x.UserId == userId && x.PeriodId == periodId)
            .ExecuteDeleteAsync();
    }
}
