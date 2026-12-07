import json
import os
import re
import sqlite3
import subprocess
import time
import xml.etree.ElementTree as ET
from pathlib import Path

package = 'com.tumarca.mercadousa'
temp = Path(os.environ['RUNNER_TEMP'])

def adb(*args):
    return subprocess.check_output(['adb', *map(str, args)], text=True).strip()

def shell(*args):
    return adb('shell', *args)

def bounds(node):
    return tuple(map(int, re.findall(r'\d+', node.attrib['bounds'])))

def nodes():
    shell('uiautomator', 'dump', '/sdcard/scroll.xml')
    return list(ET.fromstring(shell('cat', '/sdcard/scroll.xml')).iter('node'))

def find(tree, label):
    return next((n for n in tree if label in (n.get('text'), n.get('content-desc'))), None)

def tap(node):
    x1, y1, x2, y2 = bounds(node)
    shell('input', 'tap', (x1 + x2) // 2, (y1 + y2) // 2)

adb('install', temp / 'MercadoUSA-1.3.13.apk')
adb('root')
adb('wait-for-device')
assert shell('id', '-u') == '0'
app_data = f'/data/user/0/{package}'
uid = shell('stat', '-c', '%u', app_data)
fixture = temp / 'RKStorage'
with sqlite3.connect(fixture) as db:
    db.execute('CREATE TABLE catalystLocalStorage (key TEXT PRIMARY KEY, value TEXT NOT NULL)')
    db.execute('PRAGMA user_version = 1')
    db.executemany('INSERT INTO catalystLocalStorage VALUES (?, ?)', [
        ('mercadousa.language', 'es'),
        ('sb-itglmzknizotwwmqiyyn-auth-token', json.dumps({
            'access_token': 'local-emulator-fixture',
            'refresh_token': 'local-emulator-fixture',
            'expires_at': int(time.time()) + 3600,
            'user': {'id': 'c35629d1-3af4-42fc-90c4-f957aa73bbef',
                     'email': 'scroll-test@example.invalid', 'user_metadata': {}},
        })),
    ])
shell('mkdir', '-p', f'{app_data}/databases')
adb('push', fixture, f'{app_data}/databases/RKStorage')
shell('chown', f'{uid}:{uid}', f'{app_data}/databases', f'{app_data}/databases/RKStorage')
shell('restorecon', '-R', f'{app_data}/databases')
shell('svc', 'wifi', 'disable')
shell('svc', 'data', 'disable')
shell('monkey', '-p', package, '1')

def open_screen(label):
    for _ in range(10):
        tree = nodes()
        target = find(tree, label)
        if target is not None:
            tap(target)
            return
        for button in ('OK', 'Aceptar'):
            dialog = find(tree, button)
            if dialog is not None:
                tap(dialog)
                break
    raise AssertionError('Missing ' + label + ': ' + str([(n.get('text'), n.get('content-desc')) for n in tree]))

open_screen('Perfil')
open_screen('Cambiar foto de perfil')
tree = nodes()
assert find(tree, 'Elige tu foto') is not None
first = find(tree, 'Jesucristo')
assert first is not None
assert find(tree, 'Rama de olivo') is None
scroll = next(n for n in tree if n.get('scrollable') == 'true')
left, top, right, bottom = bounds(scroll)
assert bottom - top > 100
x = (left + right) // 2
y1 = top + (bottom - top) // 5
y2 = bottom - (bottom - top) // 5

def swipe(start, end):
    shell('input', 'swipe', x, start, x, end, 300)

for _ in range(12):
    swipe(y2, y1)
last = find(nodes(), 'Rama de olivo')
assert last is not None and top < bounds(last)[1] < bounds(last)[3] < bottom
for _ in range(12):
    swipe(y1, y2)
first = find(nodes(), 'Jesucristo')
assert first is not None and top < bounds(first)[1] < bounds(first)[3] < bottom
print('Verified both swipe directions, first and last tiles fully inside the scroll view.')
