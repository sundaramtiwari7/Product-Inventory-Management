@echo off
setlocal enabledelayedexpansion

set "BASE_DIR=%~dp0"
set "WRAPPER_PROPS=%BASE_DIR%.mvn\wrapper\maven-wrapper.properties"

if not exist "%WRAPPER_PROPS%" (
  echo Error: "%WRAPPER_PROPS%" not found. 1>&2
  exit /b 1
)

for /f "usebackq tokens=1,* delims==" %%A in ("%WRAPPER_PROPS%") do (
  if "%%A"=="distributionUrl" set "DISTRIBUTION_URL=%%B"
)

if "%DISTRIBUTION_URL%"=="" (
  echo Error: distributionUrl not set in "%WRAPPER_PROPS%". 1>&2
  exit /b 1
)

if "%MAVEN_USER_HOME%"=="" (
  set "MAVEN_USER_HOME=%USERPROFILE%\.m2"
)

for %%F in ("%DISTRIBUTION_URL%") do set "ARCHIVE_NAME=%%~nxF"
set "DIST_NAME=%ARCHIVE_NAME:-bin.zip=%"
set "DIST_DIR=%MAVEN_USER_HOME%\wrapper\dists\%DIST_NAME%"
set "MVN_CMD=%DIST_DIR%\%DIST_NAME%\bin\mvn.cmd"

if not exist "%MVN_CMD%" (
  echo Downloading Apache Maven from %DISTRIBUTION_URL%...
  powershell -NoProfile -ExecutionPolicy Bypass -Command ^
    "$ErrorActionPreference = 'Stop'; " ^
    "[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; " ^
    "New-Item -ItemType Directory -Force -Path '%DIST_DIR%' | Out-Null; " ^
    "$zip = Join-Path '%DIST_DIR%' '%ARCHIVE_NAME%'; " ^
    "Invoke-WebRequest -Uri '%DISTRIBUTION_URL%' -OutFile $zip; " ^
    "Expand-Archive -Path $zip -DestinationPath '%DIST_DIR%' -Force; " ^
    "Remove-Item -Path $zip -Force"
  if errorlevel 1 (
    echo Error: Failed to download or extract Apache Maven. 1>&2
    exit /b 1
  )
)

call "%MVN_CMD%" %*
exit /b %errorlevel%
