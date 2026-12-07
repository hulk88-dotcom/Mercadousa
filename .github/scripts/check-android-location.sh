#!/usr/bin/env bash
set -euo pipefail

package=com.tumarca.mercadousa
dump_ui() {
  adb shell uiautomator dump /sdcard/mercadousa-window.xml >/dev/null &&
    adb shell cat /sdcard/mercadousa-window.xml
}
find_node() {
  python3 -c '
import re, sys, xml.etree.ElementTree as ET
try:
    tree = ET.fromstring(sys.stdin.read())
except ET.ParseError:
    sys.exit(1)
for node in tree.iter("node"):
    fields = [node.get(key, "") for key in ("text", "content-desc", "resource-id")]
    if any(re.search(sys.argv[1], field) for field in fields):
        x1, y1, x2, y2 = map(int, re.findall(r"\d+", node.get("bounds", "")))
        if x2 > x1 and y2 > y1:
            print((x1+x2)//2, (y1+y2)//2)
            sys.exit(0)
sys.exit(1)
' "$1"
}
wait_for() {
  local coordinates
  for attempt in {1..10}; do
    if coordinates=$(dump_ui | find_node "$1"); then
      echo "$coordinates"
      return
    fi
    sleep 1
  done
  echo "Expected Android UI element: $1" >&2
  mkdir -p "$RUNNER_TEMP/android-diagnostics"
  dump_ui > "$RUNNER_TEMP/android-diagnostics/location-window.xml" || true
  adb exec-out screencap -p > "$RUNNER_TEMP/android-diagnostics/location-screen.png" || true
  adb logcat -d -s ReactNativeJS AndroidRuntime > "$RUNNER_TEMP/android-diagnostics/location-logcat.txt" || true
  return 1
}
tap() {
  local coordinates
  coordinates=$(wait_for "$1")
  # adb requires separate x and y arguments.
  adb shell input tap $coordinates
}
restart() {
  adb shell am force-stop "$package"
  adb shell am start -W -n "$package/.MainActivity"
}

restart
tap '⌖ (Ubicación|Location) ·'
tap '^(Código postal|ZIP code)$'
adb shell input text 10001
tap '^(Buscar|Search)$'
wait_for 'New York.*10001' >/dev/null
tap '^50 mi$'
tap '^(Ampliar mapa|Expand map)$'
wait_for '^(Salir de pantalla completa|Exit full screen)$' >/dev/null
tap '^(Aplicar|Apply)$'
wait_for '⌖ (Ubicación|Location) · 50 mi' >/dev/null
restart
tap '⌖ (Ubicación|Location) · 50 mi'
wait_for 'New York.*10001' >/dev/null
adb shell pm grant "$package" android.permission.ACCESS_COARSE_LOCATION
adb shell pm grant "$package" android.permission.ACCESS_FINE_LOCATION
adb shell cmd location set-location-enabled true
tap '^(Usar mi ubicación actual|Use my current location)$'
# Publish a fix while the fused location provider registers its request.
for attempt in {1..12}; do
  adb emu geo fix -73.99 40.75 >/dev/null
  if dump_ui | find_node '^(Ubicación actual|Current location)$' >/dev/null; then break; fi
done
wait_for '^(Ubicación actual|Current location)$' >/dev/null
tap '^5 mi$'
tap '^(Aplicar|Apply)$'
wait_for '⌖ (Ubicación|Location) · 5 mi' >/dev/null
restart
tap '⌖ (Ubicación|Location) · 5 mi'
wait_for '^(Ubicación actual|Current location)$' >/dev/null
