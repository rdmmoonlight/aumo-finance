using Microsoft.EntityFrameworkCore.Migrations;

#nullable disable

namespace AumoBackend.Migrations
{
    /// <inheritdoc />
    public partial class AddGeneralJournalConstraints : Migration
    {
        /// <inheritdoc />
        protected override void Up(MigrationBuilder migrationBuilder)
        {
            // Pemeriksaan awal: bila data lama melanggar, hentikan dengan pesan yang jelas (tidak ada data yang diubah).
            migrationBuilder.Sql(@"
DO $$
DECLARE
    negative_rows integer;
    duplicate_groups integer;
BEGIN
    SELECT COUNT(*) INTO negative_rows FROM ""GeneralJournal"" WHERE ""Debit"" < 0 OR ""Credit"" < 0;
    IF negative_rows > 0 THEN
        RAISE EXCEPTION 'Cannot add CK_GeneralJournal_Debit_Credit_NonNegative: % row(s) in GeneralJournal have a negative Debit or Credit. Fix them first.', negative_rows;
    END IF;

    SELECT COUNT(*) INTO duplicate_groups FROM (
        SELECT 1 FROM ""GeneralJournal"" GROUP BY ""UserId"", ""TransactionNumber"", ""LineOrder"" HAVING COUNT(*) > 1
    ) d;
    IF duplicate_groups > 0 THEN
        RAISE EXCEPTION 'Cannot add UX_GeneralJournal_UserId_TransactionNumber_LineOrder: % duplicate (UserId, TransactionNumber, LineOrder) group(s) exist in GeneralJournal. Fix them first.', duplicate_groups;
    END IF;
END $$;");

            migrationBuilder.DropIndex(
                name: "IX_GeneralJournal_UserId_TransactionNumber",
                table: "GeneralJournal");

            migrationBuilder.CreateIndex(
                name: "UX_GeneralJournal_UserId_TransactionNumber_LineOrder",
                table: "GeneralJournal",
                columns: new[] { "UserId", "TransactionNumber", "LineOrder" },
                unique: true);

            migrationBuilder.AddCheckConstraint(
                name: "CK_GeneralJournal_Debit_Credit_NonNegative",
                table: "GeneralJournal",
                sql: "\"Debit\" >= 0 AND \"Credit\" >= 0");
        }

        /// <inheritdoc />
        protected override void Down(MigrationBuilder migrationBuilder)
        {
            migrationBuilder.DropCheckConstraint(
                name: "CK_GeneralJournal_Debit_Credit_NonNegative",
                table: "GeneralJournal");

            migrationBuilder.DropIndex(
                name: "UX_GeneralJournal_UserId_TransactionNumber_LineOrder",
                table: "GeneralJournal");

            migrationBuilder.CreateIndex(
                name: "IX_GeneralJournal_UserId_TransactionNumber",
                table: "GeneralJournal",
                columns: new[] { "UserId", "TransactionNumber" });
        }
    }
}
