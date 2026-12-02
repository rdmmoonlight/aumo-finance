namespace AumoBackend.Services.Reports.GeneralLedgers;

using AumoBackend.Domain;
using AumoBackend.DTOs;
using AumoBackend.Models;
using Microsoft.EntityFrameworkCore;

public partial class GeneralLedgersService
{
    public async Task<BaseServiceResult> RefreshGeneralLedgersAsync(Guid userId)
    {
        var selectedPeriod = await this.ResolveSelectedPeriodAsync(userId);
        if (selectedPeriod == null)
        {
            return new BaseServiceResult { Success = false, Message = "No period is currently selected." };
        }

        var strategy = this.db.Database.CreateExecutionStrategy();
        return await strategy.ExecuteAsync(async () =>
        {
            this.db.ChangeTracker.Clear();
            await using var tx = await this.db.Database.BeginTransactionAsync();
            try
            {
                await this.ClearLedgerDataForPeriodAsync(userId, selectedPeriod.Id);

                var start = DateTime.SpecifyKind(selectedPeriod.StartDate.Date, DateTimeKind.Utc);
                var end = DateTime.SpecifyKind(selectedPeriod.EndDate.Date.AddDays(1).AddTicks(-1), DateTimeKind.Utc);

                var lines = await this.db.GeneralJournals.AsNoTracking()
                    .Include(l => l.Account)
                    .Where(l => l.UserId == userId && l.EntryDate >= start && l.EntryDate <= end)
                    .OrderBy(l => l.AccountId).ThenBy(l => l.EntryDate).ThenBy(l => l.JournalEntryId).ThenBy(l => l.LineOrder)
                    .ToListAsync();

                if (lines.Count == 0)
                {
                    await tx.CommitAsync();
                    return new BaseServiceResult { Success = true, Message = $"General Ledger refreshed for period {selectedPeriod.PeriodName} (0 transactions found)." };
                }

                var permanents = new List<GeneralLedgerPermanentAccount>();
                var temporaries = new List<GeneralLedgerTemporaryAccount>();

                foreach (var g in lines.GroupBy(l => l.AccountId))
                {
                    var acc = g.First().Account;
                    if (acc == null)
                    {
                        continue;
                    }

                    decimal running = 0;
                    bool isPermanent = AccountType.IsPermanent(AccountType.Normalize(acc.Type));
                    bool isTemporary = AccountType.IsTemporary(AccountType.Normalize(acc.Type));
                    bool isDebitNormal = IsDebitNormal(acc.Type);

                    foreach (var line in g)
                    {
                        running += isDebitNormal ? (line.Debit - line.Credit) : (line.Credit - line.Debit);
                        if (isPermanent)
                        {
                            permanents.Add(new GeneralLedgerPermanentAccount { UserId = userId, PeriodId = selectedPeriod.Id, AccountId = line.AccountId, JournalEntryId = line.JournalEntryId, JournalEntryLineId = line.LineId, EntryDate = line.EntryDate, TransactionNumber = line.TransactionNumber, LineDescription = line.LineDescription, Debit = line.Debit, Credit = line.Credit, RunningBalance = running });
                        }
                        else if (isTemporary)
                        {
                            temporaries.Add(new GeneralLedgerTemporaryAccount { UserId = userId, PeriodId = selectedPeriod.Id, AccountId = line.AccountId, JournalEntryId = line.JournalEntryId, JournalEntryLineId = line.LineId, EntryDate = line.EntryDate, TransactionNumber = line.TransactionNumber, LineDescription = line.LineDescription, Debit = line.Debit, Credit = line.Credit, RunningBalance = running });
                        }
                    }
                }

                foreach (var permanent in permanents)
                {
                    this.db.GeneralLedgerPermanentAccounts.Add(permanent);
                }

                foreach (var temporary in temporaries)
                {
                    this.db.GeneralLedgerTemporaryAccounts.Add(temporary);
                }

                await this.db.SaveChangesAsync();
                await tx.CommitAsync();
                return new BaseServiceResult { Success = true, Message = $"General Ledger refreshed for period {selectedPeriod.PeriodName}." };
            }
            catch (Exception ex)
            {
                await tx.RollbackAsync();
                return new BaseServiceResult { Success = false, Message = $"Failed to refresh: {ex.InnerException?.Message ?? ex.Message}" };
            }
        });
    }

    public async Task<BaseServiceResult> ClearSelectedPeriodLedgersAsync(Guid userId)
    {
        var period = await this.ResolveSelectedPeriodAsync(userId);
        if (period == null)
        {
            return new BaseServiceResult { Success = true, Message = "No period selected. Clear skipped." };
        }

        await this.ClearLedgerDataForPeriodAsync(userId, period.Id);
        return new BaseServiceResult { Success = true, Message = $"Cleared staging for period {period.PeriodName}." };
    }
}
