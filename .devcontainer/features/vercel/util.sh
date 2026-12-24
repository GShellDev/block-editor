#!/usr/bin/env bash

# Source environment variables before using them
[ -f /tmp/dev-container-features/devcontainer-features.builtin.env ] && . /tmp/dev-container-features/devcontainer-features.builtin.env

log() {
    echo "[INFO] $@"
}

# Detect package manager and set install command
detect_package_manager() {
    if command -v apt-get > /dev/null; then
        PKG_MANAGER="apt-get"
        PKG_UPDATE="apt-get update -y"
        PKG_INSTALL="apt-get -y install --no-install-recommends"
        PKG_CLEAN="apt-get -y clean"
        PKG_LISTS="/var/lib/apt/lists/*"
        PKG_QUERY="dpkg -s"
    elif command -v apk > /dev/null; then
        PKG_MANAGER="apk"
        PKG_UPDATE="apk update"
        PKG_INSTALL="apk add --no-cache"
        PKG_CLEAN="rm -rf /var/cache/apk/*"
        PKG_LISTS="/var/cache/apk/*"
        PKG_QUERY="apk info -e"
    elif command -v dnf > /dev/null; then
        PKG_MANAGER="dnf"
        PKG_UPDATE="dnf -y makecache"
        PKG_INSTALL="dnf -y install"
        PKG_CLEAN="dnf clean all"
        PKG_LISTS="/var/cache/dnf/*"
        PKG_QUERY="rpm -q"
    elif command -v microdnf > /dev/null; then
        PKG_MANAGER="microdnf"
        PKG_UPDATE="microdnf update"
        PKG_INSTALL="microdnf install -y"
        PKG_CLEAN="microdnf clean all"
        PKG_LISTS="/var/cache/yum/*"
        PKG_QUERY="rpm -q"
    elif command -v tdnf > /dev/null; then
        PKG_MANAGER="tdnf"
        PKG_UPDATE="tdnf makecache"
        PKG_INSTALL="tdnf install -y"
        PKG_CLEAN="tdnf clean all"
        PKG_LISTS="/var/cache/tdnf/*"
        PKG_QUERY="rpm -q"
    elif command -v yum > /dev/null; then
        PKG_MANAGER="yum"
        PKG_UPDATE="yum -y makecache"
        PKG_INSTALL="yum -y install"
        PKG_CLEAN="yum clean all"
        PKG_LISTS="/var/cache/yum/*"
        PKG_QUERY="rpm -q"
    else
        log "No supported package manager found (apt-get, apk, dnf, microdnf, tdnf, yum)."
        exit 1
    fi
}

# Checks if packages are installed and installs them if not
check_packages() {
	if ! eval $PKG_QUERY "$@" >/dev/null 2>&1; then
    log "Running $PKG_MANAGER update..."
    eval $PKG_UPDATE
		for PKG in "$@"; do
            eval "$PKG_INSTALL $PKG"
        done
	fi
}
# append line to common user profile files. eg:
# add_to_user_profiles 'export PATH="$HOME/.local/bin:$PATH"'
add_to_user_profiles() {
  local line="$1"
  local shell_profiles=(
    "${_REMOTE_USER_HOME}/.profile"
  )

  local shell
  for shell in bash zsh ash ksh fish; do
    if eval $PKG_QUERY "$shell" >/dev/null 2>&1; then
      case "$shell" in
        bash)
          shell_profiles+=(
            "${_REMOTE_USER_HOME}/.bashrc"
            "${_REMOTE_USER_HOME}/.bash_profile"
          )
          ;;
        zsh)
          shell_profiles+=(
            "${_REMOTE_USER_HOME}/.zshrc"
            "${_REMOTE_USER_HOME}/.zprofile"
          )
          ;;
        ash)
          shell_profiles+=("${_REMOTE_USER_HOME}/.ashrc")
          ;;
        ksh)
          shell_profiles+=("${_REMOTE_USER_HOME}/.kshrc")
          ;;
        fish)
          shell_profiles+=("${_REMOTE_USER_HOME}/.config/fish/config.fish")
          ;;
      esac
    fi
  done

  log "Adding line to user profiles: $line"
  
  local profile
  for profile in "${shell_profiles[@]}"; do
    if [ -f "$profile" ]; then
      if ! grep -Fxq "$line" "$profile"; then
        echo "$line" >> "$profile"
        log "Added line to $profile"
      fi
    fi
  done

  [ "$(id -u)" -eq 0 ] && chown -R "${_REMOTE_USER}:${_REMOTE_USER}" "${_REMOTE_USER_HOME}"
}
