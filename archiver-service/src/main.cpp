#include <Poco/AutoPtr.h>
#include <Poco/ConsoleChannel.h>
#include <Poco/Environment.h>
#include <Poco/FormattingChannel.h>
#include <Poco/Logger.h>
#include <Poco/PatternFormatter.h>
#include <Poco/Util/ServerApplication.h>
#include <Poco/Util/Timer.h>

#include <algorithm>
#include <atomic>
#include <cctype>
#include <string>
#include <vector>

#include "ArchiverService.hpp"
#include "DatabaseMigrator.hpp"
#include "TableRef.hpp"
#include "ArchiveWorkerTask.hpp"
#include "ConnectionString.hpp"

namespace {

std::string toLower(std::string s) {
    std::transform(s.begin(), s.end(), s.begin(),
                   [](unsigned char c) { return static_cast<char>(std::tolower(c)); });
    return s;
}

} // namespace

// ============================================================================
// Application Host (Setara dengan Generic Host / ServerApplication)
// ============================================================================
class ArchiverApplication : public Poco::Util::ServerApplication {
protected:
    void initialize(Application& self) override {
        loadConfiguration(); // Muat konfigurasi default POCO (opsional)
        ServerApplication::initialize(self);

        // Konfigurasi standar format log ke stdout/stderr (ramah Docker & Supervisord)
        Poco::AutoPtr<Poco::ConsoleChannel> console_channel(new Poco::ConsoleChannel);
        Poco::AutoPtr<Poco::PatternFormatter> formatter(
            new Poco::PatternFormatter("%Y-%m-%d %H:%M:%S [%p] [%s] %t"));
        Poco::AutoPtr<Poco::FormattingChannel> formatting_channel(
            new Poco::FormattingChannel(formatter, console_channel));
        Poco::Logger::root().setChannel(formatting_channel);
        Poco::Logger::root().setLevel("information");
    }

    void uninitialize() override {
        logger().information("Membersihkan resource Archiver Daemon...");
        ServerApplication::uninitialize();
    }

    int main(const std::vector<std::string>& args) override {
        (void)args;
        const std::string db_conn = aumo::archiver::resolveConnectionString();

        // Pembacaan konfigurasi terstandar melalui layer konfigurasi POCO
        int interval_minutes = 360;
        if (Poco::Environment::has("ARCHIVE_INTERVAL_MINUTES")) {
            try {
                interval_minutes = std::max(1, std::stoi(Poco::Environment::get("ARCHIVE_INTERVAL_MINUTES")));
            } catch (...) {}
        }

        bool purge_enabled = true;
        if (Poco::Environment::has("ARCHIVE_PURGE_ENABLED")) {
            std::string v = toLower(Poco::Environment::get("ARCHIVE_PURGE_ENABLED"));
            purge_enabled = !(v == "0" || v == "false" || v == "no" || v == "off");
        }

        const TableRef source_table{"public", "GeneralJournal"};
        const TableRef archive_table{"archive", "GeneralJournal"};
        const TableRef periods_table{"public", "Periods"};

        DatabaseMigrator migrator(db_conn);
        ArchiverService archiver(db_conn);

        logger().information("Service Archiver C++ dimulai (Interval: %d menit, Purge: %b).",
                             interval_minutes, purge_enabled);

        Poco::Util::Timer timer;
        const long interval_ms = static_cast<long>(interval_minutes) * 60 * 1000;

        // Jalankan langsung saat startup (delay 0 ms), lalu ulangi setiap interval_ms
        timer.schedule(
            new aumo::archiver::ArchiveWorkerTask(
                archiver, migrator, source_table, archive_table,
                periods_table, purge_enabled, interval_minutes, _stop_requested),
            0,
            interval_ms
        );

        // Blokir thread utama sampai menerima SIGTERM / SIGINT dari Docker atau Supervisord
        waitForTerminationRequest();

        logger().information("Sinyal berhenti diterima. Menghentikan scheduler...");
        _stop_requested.store(true);
        timer.cancel(true); // Tunggu tugas yang sedang berjalan selesai sebelum keluar

        return Application::EXIT_OK;
    }

private:
    std::atomic<bool> _stop_requested{false};
};

int main(int argc, char** argv) {
    ArchiverApplication app;
    return app.run(argc, argv);
}
