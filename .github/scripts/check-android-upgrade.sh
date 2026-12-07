#!/usr/bin/env bash
set -euo pipefail

package=com.tumarca.mercadousa
listing=https://mercadousa.dreamycouch32.chatgpt.site/listing/ab5ab544-e552-415d-bf19-0e6c2e3eab0d
dump_ui() {
  adb shell uiautomator dump /sdcard/mercadousa-window.xml >/dev/null &&
    adb shell cat /sdcard/mercadousa-window.xml
}

diagnostics() {
  status=$?
  if ((status)); then
    mkdir -p "$RUNNER_TEMP/android-diagnostics"
    dump_ui > "$RUNNER_TEMP/android-diagnostics/window.xml" || true
    adb shell dumpsys activity activities | rg "ResumedActivity" || true
    adb shell dumpsys window | rg "mCurrentFocus" || true
    adb exec-out screencap -p > "$RUNNER_TEMP/android-diagnostics/screen.png" || true
    adb logcat -d -s ReactNativeJS AndroidRuntime > "$RUNNER_TEMP/android-diagnostics/logcat.txt" || true
  fi
}
trap diagnostics EXIT

installed_version() {
  adb shell dumpsys package "$package" | awk -v code="$1" -v name="$2" '
    /versionCode=/ && $1 == "versionCode=" code { code_ok = 1 }
    /versionName=/ && $1 == "versionName=" name { name_ok = 1 }
    END { exit !(code_ok && name_ok) }'
}

adb shell input keyevent KEYCODE_WAKEUP
adb shell wm dismiss-keyguard
adb shell cmd statusbar collapse
adb install "$RUNNER_TEMP/MercadoUSA-1.3.14.apk"
installed_version 27 1.3.14
first_install=$(adb shell dumpsys package "$package" | sed -n 's/^[[:space:]]*firstInstallTime=//p')

adb install -r "$RUNNER_TEMP/MercadoUSA-1.3.15.apk"
installed_version 28 1.3.15
[[ -n "$first_install" && "$first_install" == "$(adb shell dumpsys package "$package" | sed -n 's/^[[:space:]]*firstInstallTime=//p')" ]]

if [[ "$(adb shell getprop ro.build.version.sdk)" -ge 31 ]]; then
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
else
  adb shell am start -W -a android.intent.action.VIEW -d "$listing" -p "$package"
fi



# Ensure the catalog and banner are ready before taking the guest through the UI.
adb shell am force-stop "$package"
adb shell am start -W -n "$package/.MainActivity"
for attempt in {1..15}; do
  home=$(dump_ui) || continue
  if [[ "$home" == *'home-scenery'* ]]; then break; fi
  sleep 2
done
[[ "${home:-}" == *'home-scenery'* ]]
[[ "$home" != *'Paisajes de México'* && "$home" != *'Paisajes de EE. UU.'* ]]
read -r x y < <(python3 -c '
import re, sys, xml.etree.ElementTree as ET
node = next(n for n in ET.fromstring(sys.argv[1]).iter("node")
            if n.get("resource-id", "").endswith("home-scenery"))
x1, y1, x2, y2 = map(int, re.findall(r"\d+", node.attrib["bounds"]))
print((x1 + x2) // 2, y1 + (y2 - y1) // 3)
' "$home")
adb shell input tap "$x" "$y"
for attempt in {1..8}; do
  viewer=$(dump_ui) || continue
  if [[ "$viewer" == *'Siguiente foto'* ]]; then break; fi
  sleep 2
done
[[ "$viewer" == *'Siguiente foto'* ]]
adb shell input keyevent 4

# Load the signed-out listing in the running app so both link paths are covered
# independently of the emulator's initial browser and launcher startup.
adb shell am start -W -a android.intent.action.VIEW -d "$listing" -p "$package"
for attempt in {1..15}; do
  detail=$(dump_ui) || continue
  if [[ "$detail" == *'Ampliar fotografía'* && "$detail" == *'Descripción'* &&
        "$detail" != *'Sin fotografía'* ]]; then
    break
  fi
  sleep 2
done
if [[ "${detail:-}" != *'Ampliar fotografía'* || "${detail:-}" != *'Descripción'* ||
      "${detail:-}" == *'Sin fotografía'* ]]; then
  echo 'The guest product detail did not show its photo and description.' >&2
  exit 1
fi
echo 'Guest product photo and description verified.'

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
