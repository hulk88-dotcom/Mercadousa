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

dump_ui() {
  adb shell uiautomator dump /sdcard/mercadousa-window.xml >/dev/null &&
    adb shell cat /sdcard/mercadousa-window.xml
}

# The signed-out App Link must load a product and its gallery.
for attempt in {1..15}; do
  detail=$(dump_ui) || continue
  if [[ "$detail" == *'Ampliar fotografía'* && "$detail" == *'Descripción'* &&
        "$detail" != *'Sin fotografía'* ]]; then
    break
  fi
  sleep 2
done
[[ "$detail" == *'Ampliar fotografía'* && "$detail" == *'Descripción'* &&
   "$detail" != *'Sin fotografía'* ]]
adb shell input keyevent 4

# The home banner is tappable and opens the mixed gallery without registration.
for attempt in {1..12}; do
  home=$(dump_ui) || continue
  if [[ "$home" == *'home-scenery'* ]]; then break; fi
  sleep 2
done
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
