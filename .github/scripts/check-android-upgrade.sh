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

adb install "$RUNNER_TEMP/MercadoUSA-1.3.11.apk"
installed_version 24 1.3.11
first_install=$(adb shell dumpsys package "$package" | sed -n 's/^[[:space:]]*firstInstallTime=//p')

adb install -r "$RUNNER_TEMP/MercadoUSA-1.3.12.apk"
installed_version 25 1.3.12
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
