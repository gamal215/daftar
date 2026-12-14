#!/usr/bin/env python3
"""بيجدّد data/gamal215.json — النسخة المحفوظة اللي بتظهر لو GitHub رفض الطلبات.

الاستخدام:  GITHUB_TOKEN=... python3 tools/refresh-snapshot.py
بيحتاج توكن عشان ميجيش على حد الطلبات المجاني. التاريخ بيتكتب بالعربي جوه الملف.
"""
import json, os, sys, urllib.request
from datetime import datetime, timezone, timedelta

LOGIN = 'gamal215'
KEEP = ['name','full_name','description','language','stargazers_count','forks_count',
        'pushed_at','created_at','html_url','homepage','topics','archived','fork']

def main():
    tok = os.environ.get('GITHUB_TOKEN')
    if not tok:
        sys.exit('لازم GITHUB_TOKEN في البيئة')
    req = urllib.request.Request(
        f'https://api.github.com/users/{LOGIN}/repos?per_page=100&sort=pushed',
        headers={'Authorization': f'Bearer {tok}', 'Accept': 'application/vnd.github+json',
                 'User-Agent': 'daftar-snapshot'})
    with urllib.request.urlopen(req, timeout=30) as r:
        repos = json.load(r)
    out = []
    for repo in repos:
        if repo.get('archived'):
            continue
        d = {k: repo.get(k) for k in KEEP}
        d['license'] = (repo.get('license') or {}).get('spdx_id') if repo.get('license') else None
        out.append(d)
    now = datetime.now(timezone.utc) + timedelta(hours=2)  # القاهرة
    doc = {'saved_at': now.isoformat(timespec='seconds'), 'ar': 'نسخة محفوظة', 'login': LOGIN, 'repos': out}
    # التاريخ بالعربي: ١٤ ديسمبر ٢٠٢٦، ٤:٣٣ م
    months = ['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر']
    ar = str.maketrans('0123456789', '٠١٢٣٤٥٦٧٨٩')
    h = now.hour % 12 or 12
    doc['ar'] = f"{now.day} {months[now.month-1]} {now.year}، {h}:{now.minute:02d} {'ص' if now.hour < 12 else 'م'}".translate(ar)
    path = os.path.join(os.path.dirname(__file__), '..', 'data', f'{LOGIN}.json')
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(doc, f, ensure_ascii=False, separators=(',', ':'))
    print(f'{len(out)} repos -> {path}  ({doc["ar"]})')

if __name__ == '__main__':
    main()
