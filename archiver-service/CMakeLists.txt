cmake_minimum_required(VERSION 3.20)
project(ArchiverService LANGUAGES CXX)

set(CMAKE_EXPORT_COMPILE_COMMANDS ON)

file(GLOB_RECURSE SOURCES CONFIGURE_DEPENDS
    "${CMAKE_CURRENT_SOURCE_DIR}/src/*.cpp"
)

add_executable(archiver-service ${SOURCES})

target_compile_features(archiver-service PRIVATE cxx_std_20)
set_target_properties(archiver-service PROPERTIES CXX_EXTENSIONS OFF)

target_include_directories(archiver-service PRIVATE
    "${CMAKE_CURRENT_SOURCE_DIR}/include"
)

find_package(Poco CONFIG REQUIRED COMPONENTS Foundation Util)
find_package(libpqxx CONFIG REQUIRED)

target_link_libraries(archiver-service PRIVATE
    Poco::Foundation
    Poco::Util
    libpqxx::pqxx
)