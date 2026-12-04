#pragma once

#include <Poco/Logger.h>
#include <Poco/Util/TimerTask.h>

#include <atomic>
#include <exception>
#include <string>

#include "ArchiverService.hpp"
#include "DatabaseMigrator.hpp"
#include "TableRef.hpp"

namespace aumo::archiver {

// ============================================================================
// Worker Task (Setara dengan ExecuteAsync pada BackgroundService .NET)
// ============================================================================
class ArchiveWorkerTask : public Poco::Util::TimerTask {
public:
    ArchiveWorkerTask(ArchiverService& archiver,
                      DatabaseMigrator& migrator,
                      const TableRef& source,
                      const TableRef& archive,
                      const TableRef& periods,
                      bool purge_enabled,
                      int interval_minutes,
                      std::atomic<bool>& stop_requested)
        : _archiver(archiver),
          _migrator(migrator),
          _source(source),
          _archive(archive),
          _periods(periods),
          _purge_enabled(purge_enabled),
          _interval_minutes(interval_minutes),
          _stop_requested(stop_requested),
          _logger(Poco::Logger::get("ArchiverWorker")) {}

    void run() override {
        if (_stop_requested.load()) return;

        try {
            // Pastikan migrasi selesai sebelum siklus pengarsipan pertama berjalan
            if (!_migrated) {
                _logger.information("Menunggu tabel sumber dan menjalankan migrasi...");
                _migrator.waitForSourceTable(_source, 15);
                if (_stop_requested.load()) return;

                if (!_migrator.runMigrations(_source, _archive)) {
                    _logger.warning("Migrasi belum siap, akan dicoba ulang pada siklus berikutnya.");
                    return;
                }
                _migrated = true;
                _logger.information("Migrasi database berhasil diverifikasi.");
            }

            _logger.information("Memulai siklus pengarsipan periode tutup buku...");
            if (_archiver.archiveClosedPeriods(_source, _archive, _periods) && _purge_enabled) {
                _archiver.purgeArchivedClosedPeriods(_source, _archive, _periods);
            }

            _logger.information("Selesai. Pemeriksaan berikutnya dalam %d menit.", _interval_minutes);
        } catch (const std::exception& ex) {
            _logger.error("Terjadi kesalahan saat eksekusi worker: %s", std::string(ex.what()));
        } catch (...) {
            _logger.error("Terjadi kesalahan tidak dikenal pada worker.");
        }
    }

private:
    ArchiverService& _archiver;
    DatabaseMigrator& _migrator;
    TableRef _source;
    TableRef _archive;
    TableRef _periods;
    bool _purge_enabled;
    int _interval_minutes;
    std::atomic<bool>& _stop_requested;
    bool _migrated{false};
    Poco::Logger& _logger;
};

} // namespace aumo::archiver
