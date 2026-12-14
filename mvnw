#!/bin/sh
# Apache Maven Wrapper (only-script) startup script for Unix/macOS/Git Bash

set -eu

BASE_DIR=$(CDPATH= cd -- "$(dirname -- "$0")" && pwd)
WRAPPER_PROPS="$BASE_DIR/.mvn/wrapper/maven-wrapper.properties"

if [ ! -f "$WRAPPER_PROPS" ]; then
  echo "Error: $WRAPPER_PROPS not found." >&2
  exit 1
fi

DISTRIBUTION_URL=$(grep '^distributionUrl=' "$WRAPPER_PROPS" | head -n 1 | cut -d'=' -f2- | tr -d '\r')
if [ -z "$DISTRIBUTION_URL" ]; then
  echo "Error: distributionUrl not set in $WRAPPER_PROPS." >&2
  exit 1
fi

MAVEN_USER_HOME="${MAVEN_USER_HOME:-$HOME/.m2}"
ARCHIVE_NAME=$(basename "$DISTRIBUTION_URL")
DIST_NAME="${ARCHIVE_NAME%-bin.zip}"
DIST_DIR="$MAVEN_USER_HOME/wrapper/dists/$DIST_NAME"
MVN_EXEC="$DIST_DIR/$DIST_NAME/bin/mvn"

if [ ! -x "$MVN_EXEC" ]; then
  mkdir -p "$DIST_DIR"
  TMP_ZIP="$DIST_DIR/$ARCHIVE_NAME"
  echo "Downloading Apache Maven from $DISTRIBUTION_URL..."
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL "$DISTRIBUTION_URL" -o "$TMP_ZIP"
  elif command -v wget >/dev/null 2>&1; then
    wget -q "$DISTRIBUTION_URL" -O "$TMP_ZIP"
  else
    echo "Error: curl or wget is required to download Maven." >&2
    exit 1
  fi
  unzip -q -o "$TMP_ZIP" -d "$DIST_DIR"
  rm -f "$TMP_ZIP"
  chmod +x "$MVN_EXEC"
fi

exec "$MVN_EXEC" "$@"
