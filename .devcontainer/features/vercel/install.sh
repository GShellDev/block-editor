#!/bin/bash

set -e
. ./util.sh

detect_package_manager

INSTALL_VERCEL_CLI="${INSTALLVERCELCLI:-false}"
PACKAGE_MANAGER="${PACKAGEMANAGER:-npm}"

check_packages curl wget ca-certificates build-essential python3 python3-pip hyfetch

case "${PACKAGE_MANAGER}" in
  "npm") add_to_user_profiles "export PACKAGE_MANAGER=npm" ;;
  "pnpm")
    add_to_user_profiles "export PACKAGE_MANAGER=pnpm"
    if ! check_command pnpm; then
      log "ERROR" "pnpm not found. Install pnpm in ./features/node or switch PACKAGE_MANAGER to npm/yarn."
      exit 1
    fi
    ;;
  "yarn")
    add_to_user_profiles "export PACKAGE_MANAGER=yarn"
    if ! check_command yarn; then
      log "ERROR" "yarn not found. Install yarn in ./features/node or switch PACKAGE_MANAGER to npm/pnpm."
      exit 1
    fi
    ;;
  *)
    log "ERROR" "Unsupported package manager: ${PACKAGE_MANAGER}"
    exit 1
    ;;
esac

if [ "${INSTALL_VERCEL_CLI}" = "true" ]; then
  case "${PACKAGE_MANAGER}" in
    "npm")
      npm install -g "vercel@${VERSION:-latest}"
      ;;
    "pnpm")
      pnpm add -g "vercel@${VERSION:-latest}"
      ;;
    "yarn")
      yarn global add "vercel@${VERSION:-latest}"
      ;;
    *)
      log "ERROR" "Unsupported package manager: ${PACKAGE_MANAGER}"
      exit 1
      ;;
  esac
fi
