#!/usr/bin/env bash
set -euo pipefail

package=com.tumarca.mercadousa
listing=https://mercadousa.dreamycouch32.chatgpt.site/listing/ab5ab544-e552-415d-bf19-0e6c2e3eab0d
installed_version() {
  adb shell dumpsys package "$package" | awk -v code="$1" -v name="$2" '
    /versionCode=/ && $1 == "versionCode=" code { code_ok = 1 }
    /versionName=/ && $1 == "versionName=" name { name_ok = 1 }
    END { exit !(code_ok && name_ok) }'
}

adb install "$RUNNER_TEMP/MercadoUSA-1.3.13.apk"
installed_version 26 1.3.13
first_install=$(adb shell dumpsys package "$package" | sed -n 's/^[[:space:]]*firstInstallTime=//p')

adb install -r "$RUNNER_TEMP/MercadoUSA-1.3.14.apk"
installed_version 27 1.3.14
[[ -n "$first_install" && "$first_install" == "$(adb shell dumpsys package "$package" | sed -n 's/^[[:space:]]*firstInstallTime=//p')" ]]

adb shell pm verify-app-links --re-verify "$package"
for attempt in {1..30}; do
  links=$(adb shell pm get-app-links "$package")
  if grep -Eq 'mercadousa\.dreamycouch32\.chatgpt\.site: verified' <<< "$links"; then
    break
  fi
  sleep 2
done
printf '%s\n' "$links"
grep -Eq 'mercadousa\.dreamycouch32\.chatgpt\.site: verified' <<< "$links"
result=$(adb shell am start -W -a android.intent.action.VIEW -c android.intent.category.BROWSABLE -d "$listing")
printf '%s\n' "$result"
grep -F "Activity: $package/" <<< "$result"

# Open a private route from a clean guest session and verify the account prompt.
adb shell am force-stop "$package"
adb shell am start -W -a android.intent.action.VIEW -d 'mercadousa://messages' -p "$package"
for attempt in {1..12}; do
  if adb shell uiautomator dump /sdcard/mercadousa-window.xml >/dev/null &&
      adb shell cat /sdcard/mercadousa-window.xml | grep 'Inicia sesión o crea tu cuenta\.' >/dev/null; then
    echo 'The restricted route prompted the guest to sign in or register.'
    exit 0
  fi
  sleep 2
done
echo 'The restricted route did not show the guest account prompt.' >&2
exit 1
