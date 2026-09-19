"""Read public directory pages discovered by web searches. No login or credentials."""
import json, re, time, urllib.request
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor, as_completed

ROOT = Path(__file__).resolve().parent

def fetch(item):
    url, groups = item
    try:
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        html = urllib.request.urlopen(req, timeout=20).read().decode()
        match = re.search(r'<script id="__NEXT_DATA__"[^>]*>(.*?)</script>', html)
        if match:
            data = json.loads(match.group(1))['props']['pageProps']
            academy = data.get('academy')
            if academy:
                keep = ['name', 'address', 'addressRoad', 'latitude', 'longitude', 'phone',
                        'isVirtualPhone', 'links', 'infoLinks', 'updatedAt', 'learnsId']
                result = {k: academy.get(k) for k in keep}
                # Only short contact/location evidence, not the full copyrighted profile.
                desc = (academy.get('description') or '') + '\n' + '\n'.join(b.get('description') or '' for b in academy.get('blogs', []))
                result['contactEvidence'] = re.findall(r'.{0,35}(?:0\d{1,2}[- .]\d{3,4}[- .]\d{4}|훈련장|훈련 장소).{0,65}', desc)[:4]
                return {'url': url, 'groups': groups, **result}
        blocks = re.findall(r'<script[^>]+type="application/ld\+json"[^>]*>(.*?)</script>', html)
        for block in blocks:
            try:
                obj = json.loads(block)
                nodes = obj if isinstance(obj, list) else obj.get('@graph', [obj])
                for node in nodes:
                    if isinstance(node, dict) and node.get('geo'):
                        return {'url': url, 'groups': groups, 'name': node.get('name'),
                                'address': node.get('address'), 'latitude': node['geo'].get('latitude'),
                                'longitude': node['geo'].get('longitude'), 'phone': node.get('telephone')}
            except (ValueError, TypeError):
                pass
        return {'url': url, 'groups': groups, 'error': 'No structured location'}
    except Exception as e:
        return {'url': url, 'groups': groups, 'error': str(e)}

if __name__ == '__main__':
    urls = json.loads((ROOT / 'page-urls.json').read_text())
    target = ROOT / 'public-pages.json'
    results = json.loads(target.read_text()) if target.exists() else []
    done = {r['url'] for r in results}
    with ThreadPoolExecutor(max_workers=4) as pool:
        tasks = [pool.submit(fetch, pair) for pair in urls.items() if pair[0] not in done]
        for future in as_completed(tasks):
            results.append(future.result())
            target.write_text(json.dumps(results, ensure_ascii=False, indent=2))
            if len(results) % 20 == 0:
                print('Read', len(results), 'pages', flush=True)
    print('Locations:', sum(bool(r.get('latitude')) for r in results), '/', len(results))
