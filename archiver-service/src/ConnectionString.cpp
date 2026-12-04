#include "connection-string.hpp"

#include <Poco/Environment.h>

#include <algorithm>
#include <cctype>
#include <initializer_list>
#include <map>
#include <string>

#include "Str.hpp"

namespace aumo::archiver {
namespace {

std::string lower(std::string s) {
    std::transform(s.begin(), s.end(), s.begin(),
                   [](unsigned char c) { return static_cast<char>(std::tolower(c)); });
    return s;
}

std::string npgsqlToLibpq(const std::string& npgsql) {
    std::map<std::string, std::string> kv;
    size_t pos = 0;
    while (pos < npgsql.size()) {
        size_t end = npgsql.find(';', pos);
        if (end == std::string::npos) end = npgsql.size();
        std::string part = npgsql.substr(pos, end - pos);
        size_t eq = part.find('=');
        if (eq != std::string::npos) {
            std::string key = lower(part.substr(0, eq));
            key.erase(std::remove(key.begin(), key.end(), ' '), key.end());
            kv[key] = part.substr(eq + 1);
        }
        pos = end + 1;
    }

    auto get = [&](std::initializer_list<const char*> names) -> std::string {
        for (auto n : names) {
            if (kv.count(n)) return kv[n];
        }
        return "";
    };

    std::string out;
    auto add = [&](const char* k, const std::string& v) {
        if (v.empty()) return;
        std::string esc;
        for (char c : v) {
            if (c == '\\' || c == '\'') esc += '\\';
            esc += c;
        }
        out += cat(k, "='", esc, "' ");
    };

    add("host", get({"host", "server"}));
    add("port", get({"port"}));
    add("dbname", get({"database", "dbname"}));
    add("user", get({"username", "userid", "uid", "user"}));
    add("password", get({"password", "pwd"}));

    std::string ssl = lower(get({"sslmode"}));
    if (ssl == "require" || ssl == "verifyfull" || ssl == "verifyca") {
        out += "sslmode=require ";
    } else if (ssl == "disable") {
        out += "sslmode=disable ";
    }
    return out;
}

} // namespace

std::string resolveConnectionString() {
    if (Poco::Environment::has("DATABASE_URL")) {
        std::string url = Poco::Environment::get("DATABASE_URL");
        if (!url.empty()) return url;
    }
    if (Poco::Environment::has("ConnectionStrings__DefaultConnection")) {
        std::string dn = Poco::Environment::get("ConnectionStrings__DefaultConnection");
        if (!dn.empty()) {
            if (dn.rfind("postgres://", 0) == 0 || dn.rfind("postgresql://", 0) == 0) return dn;
            return npgsqlToLibpq(dn);
        }
    }
    return "host=localhost port=5432 dbname=aumo_db user=postgres password=secret";
}

} // namespace aumo::archiver
