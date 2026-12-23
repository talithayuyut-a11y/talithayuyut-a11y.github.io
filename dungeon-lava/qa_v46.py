#!/usr/bin/env python3
"""Dungeon Lava V46 playable QA.

Runs the real game in headless Chromium at iPhone viewports, drives it through
its own API instead of flaky taps, and asserts the things V46 claims to fix:
page errors, the one-hero start, roster unlocking, HUD collisions on small
screens, save round-trips, and that the dark grade is actually dark but still
leaves enemies readable.

    python3 qa_v46.py [--shots DIR]
"""
from pathlib import Path
import argparse, json, sys
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent
VIEWPORTS = [(320, 568), (375, 667), (390, 844), (430, 932), (844, 390), (932, 430)]
HUD_IDS = ['hudL', 'hudR', 'nomadQuickBtn', 'mini', 'gate38', 'joy', 'hudB',
           'tabs', 'strip', 'npcBtn', 'bossbar', 'nomadOnlineBtn', 'nomadChatBtn']

# Two HUD elements only genuinely conflict when both actually take input: a
# transparent full-width container that ignores pointer events is not stealing
# anything. Containers are therefore expanded into the controls inside them.
COLLIDE_JS = """(ids) => {
  const vis = el => {
    if (!el) return false;
    for (let n = el; n && n !== document.body; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (cs.display === 'none' || cs.visibility === 'hidden' || +cs.opacity === 0) return false;
      if (n.hasAttribute && n.hasAttribute('hidden')) return false;
    }
    return true;
  };
  const takesInput = el => getComputedStyle(el).pointerEvents !== 'none';
  const parts = [];
  for (const id of ids) {
    const el = document.getElementById(id);
    if (!vis(el)) continue;
    const kids = [...el.querySelectorAll('button,a,input,select,[role=button]')].filter(k => vis(k) && takesInput(k));
    const targets = kids.length ? kids : (takesInput(el) ? [el] : []);
    for (const t of targets) {
      const r = t.getBoundingClientRect();
      if (r.width * r.height > 1) parts.push([id, r]);
    }
  }
  const seen = new Set(), out = [];
  for (let i = 0; i < parts.length; i++) for (let j = i + 1; j < parts.length; j++) {
    const [a, r] = parts[i], [b, s] = parts[j];
    if (a === b) continue;
    const ox = Math.min(r.right, s.right) - Math.max(r.left, s.left);
    const oy = Math.min(r.bottom, s.bottom) - Math.max(r.top, s.top);
    if (ox > 1 && oy > 1) {
      const key = a + '|' + b;
      if (!seen.has(key)) { seen.add(key); out.push([a, b, Math.round(ox), Math.round(oy)]); }
    }
  }
  return out;
}"""

def frame_stats(png_bytes):
    """Luminance profile of a rendered frame.

    The world canvas is created without preserveDrawingBuffer, so reading it
    back inside the page returns black; the numbers have to come from a real
    screenshot. A dark-fantasy frame should sit low on average while keeping
    bright highlights and a wide spread, or enemies have nothing to read
    against.
    """
    from PIL import Image
    import io as _io
    im = Image.open(_io.BytesIO(png_bytes)).convert('RGB').resize((160, 160))
    px = list(im.getdata())
    vals = sorted((0.2126 * r + 0.7152 * g + 0.0722 * b) / 255 for r, g, b in px)
    sat = sum((max(p) - min(p)) / 255 for p in px) / len(px)
    n = len(vals)
    return {'mean': round(sum(vals) / n, 3), 'p05': round(vals[n // 20], 3),
            'p50': round(vals[n // 2], 3), 'p98': round(vals[n * 98 // 100], 3),
            'saturation': round(sat, 3)}

QA_HOOK = ("window.qa={S,heroes,save,recruit,avgLv,openTab,bossPack,act,hurt,foes,capacity,HEROES,FOES,scene,cam,renderer,DANGER:typeof DANGER==='undefined'?null:DANGER,alive,packs,spawnPack,later,BIG,L};\n"
           "requestAnimationFrame(loop);\nif('serviceWorker'")


def run(shots: Path | None):
    results = []

    def check(name, ok, detail=''):
        results.append(('PASS' if ok else 'FAIL', name, detail))
        print(('PASS' if ok else 'FAIL') + ': ' + name + ((' — ' + str(detail)) if detail and not ok else ''), flush=True)

    with sync_playwright() as pw:
        browser = pw.chromium.launch(args=['--enable-unsafe-swiftshader'])
        page = browser.new_page(viewport={'width': 390, 'height': 844}, has_touch=True,
                                is_mobile=True, service_workers='block')
        errors = []

        def handle(route):
            url = route.request.url.split('?')[0]
            if not url.startswith('http://localhost/'):
                return route.abort()
            path = ROOT / url.split('/')[-1]
            if not path.is_file():
                return route.abort()
            if path.name == 'game39.html':
                src = path.read_text(encoding='utf-8').replace(
                    "requestAnimationFrame(loop);\nif('serviceWorker'", QA_HOOK)
                return route.fulfill(body=src, content_type='text/html')
            route.fulfill(path=path)

        page.route('**/*', handle)
        page.on('pageerror', lambda e: errors.append(str(e)))
        page.set_default_timeout(60000)
        page.goto('http://localhost/game39.html')
        page.wait_for_function("typeof window.qa === 'object'")

        check('game boots with no page errors', not errors, errors[:2])

        # ---- one-hero start ----
        page.locator('[data-class="4"]').tap()
        page.wait_for_timeout(900)
        team = page.evaluate('qa.S.team')
        owned = page.evaluate('qa.S.heroes.filter(h=>h.owned).length')
        check('a new game starts with exactly one hero', team == [4] and owned == 1,
              {'team': team, 'owned': owned})
        check('roster capacity starts at one slot', page.evaluate('qa.capacity()') == 1,
              page.evaluate('qa.capacity()'))

        # Skip the intro and clear any dialogue through the game's own handler,
        # which is deterministic where tapping a typewriter mid-animation is not.
        page.evaluate("document.querySelector('#cutSkip')?.click()")
        page.wait_for_timeout(400)
        page.evaluate("""() => {
          const d = document.getElementById('dlg');
          for (let i = 0; i < 60 && d && !d.hidden; i++) d.dispatchEvent(new MouseEvent('click', {bubbles: true}));
        }""")
        page.wait_for_timeout(300)
        check('intro dialogue can be cleared', page.evaluate("document.getElementById('dlg').hidden"))

        # ---- roster unlock at level 10 ----
        page.evaluate('qa.S.auto=false;qa.S.heroes[4].lv=9;qa.recruit&&0')
        cap9 = page.evaluate('qa.capacity()')
        page.evaluate('qa.S.heroes[4].lv=10')
        cap10 = page.evaluate('qa.capacity()')
        page.evaluate('qa.S.heroes[4].lv=20')
        cap20 = page.evaluate('qa.capacity()')
        check('the second hero slot unlocks at level 10, not before',
              cap9 == 1 and cap10 == 2 and cap20 == 3, {'lv9': cap9, 'lv10': cap10, 'lv20': cap20})

        # ---- save round-trip ----
        page.evaluate('qa.S.gold=12345;qa.save()')
        page.wait_for_timeout(200)
        stored = page.evaluate("JSON.parse(localStorage.getItem('lavaGuest39')||'null')")
        check('progress is written to the local save', bool(stored) and stored.get('gold') == 12345,
              stored and stored.get('gold'))

        # ---- dark grade ----
        page.wait_for_timeout(1200)
        view_png = page.locator('#view canvas').first.screenshot()
        luma = frame_stats(view_png)
        print('    frame stats: ' + json.dumps(luma), flush=True)
        check('the world renders dark but keeps highlights',
              luma['mean'] < 0.40 and luma['p98'] > 0.30, luma)
        check('shadows are enabled on a touch device',
              page.evaluate('qa.renderer.shadowMap.enabled') is True)
        check('the screen grade layer is present',
              page.evaluate("!!document.getElementById('nomadGradeV46')"))

        if shots:
            shots.mkdir(parents=True, exist_ok=True)
            (shots / 'world-canvas.png').write_bytes(view_png)
            page.screenshot(path=str(shots / 'world-390x844.png'))

        # ---- skill combat: telegraphed heavy attacks are dodgeable ----
        combat = page.evaluate("""() => {
          if (!qa.DANGER) return { error: 'no danger zones in this build' };
          const boss = qa.bossPack.mobs.find(m => qa.BIG(m.kind));
          if (!boss) return { error: 'no boss unit' };
          const hero = qa.heroes[0];
          boss.alive = true; boss.aggro = true; boss.hp = boss.max;
          hero.alive = true; hero.hp = hero.max = 100000;
          // hurt() ignores damage to an arena pack while the party is away from
          // its home, so park the arena on the party for the probe.
          if (boss.pack) boss.pack.home = { x: qa.L.x, z: qa.L.z };

          // Phase thresholds: these fire from hurt(), not from a timer.
          qa.hurt(boss, boss.max * 0.55, '');
          const phase2 = !!boss.phase2, phase3a = !!boss.phase3;
          qa.hurt(boss, boss.max * 0.30, '');
          const phase3 = !!boss.phase3;
          boss.hp = boss.max; boss.phase2 = 0; boss.phase3 = 0;

          // A heavy attack must register a drawn zone before it lands.
          boss.pos.set ? boss.pos.set(0, 0, 0) : Object.assign(boss.pos, { x: 0, z: 0 });
          boss.hits = 2;                       // next act() is the 3rd hit
          hero.pos.x = 0.5; hero.pos.z = 0;    // standing on top of the boss
          const before = qa.DANGER.length;
          qa.act(boss, hero);
          const zone = qa.DANGER[qa.DANGER.length - 1];
          const telegraphed = qa.DANGER.length === before + 1 && zone && zone.r >= 5 && zone.wind >= 0.5;

          // Resolve the pending impact with the hero still inside.
          const hpInside0 = hero.hp;
          qa.later.filter(e => e.t > 0).forEach(e => e.fn());
          qa.later.length = 0;
          const tookDamageInside = hero.hp < hpInside0;

          // Same attack, hero steps outside the circle before impact.
          qa.DANGER.length = 0;
          hero.hp = hero.max; boss.hits = 2;
          qa.act(boss, hero);
          const z2 = qa.DANGER[qa.DANGER.length - 1];
          hero.pos.x = (z2 ? z2.r : 6) + 3; hero.pos.z = 0;
          const hpOutside0 = hero.hp;
          qa.later.filter(e => e.t > 0).forEach(e => e.fn());
          qa.later.length = 0;
          const safeOutside = hero.hp === hpOutside0;

          return { phase2, phase3a, phase3, telegraphed, tookDamageInside, safeOutside,
                   wind: z2 && z2.wind, radius: z2 && z2.r };
        }""")
        print('    combat probe: ' + json.dumps(combat), flush=True)
        check('the boss enters phase 2 at half health', combat.get('phase2') and not combat.get('phase3a'), combat)
        check('the boss enters a third phase at a quarter health', combat.get('phase3'), combat)
        check('a heavy attack draws a danger zone before it lands',
              combat.get('telegraphed'), combat)
        check('standing in the zone at impact takes the hit', combat.get('tookDamageInside'), combat)
        check('stepping out of the zone avoids the hit', combat.get('safeOutside'), combat)
        check('the wind-up is long enough to react to on a phone',
              (combat.get('wind') or 0) >= 0.55, combat.get('wind'))

        # ---- HUD layout across phone sizes ----
        for w, h in VIEWPORTS:
            page.set_viewport_size({'width': w, 'height': h})
            page.wait_for_function('document.querySelector("#view").clientWidth===innerWidth')
            page.wait_for_timeout(350)
            collisions = page.evaluate(COLLIDE_JS, HUD_IDS)
            check(f'HUD has no overlapping controls at {w}x{h}', not collisions, collisions)
            # Nothing invisible may sit on top of the thumb stick: V45 let the
            # transparent hero-portrait band swallow part of it in landscape.
            dead = page.evaluate("""() => {
              const j = document.getElementById('joy');
              if (!j || getComputedStyle(j).display === 'none') return [];
              const r = j.getBoundingClientRect(), cx = r.x + r.width / 2, cy = r.y + r.height / 2;
              const bad = [];
              for (let a = 0; a < 360; a += 30) {
                const x = cx + Math.cos(a * Math.PI / 180) * r.width * 0.34;
                const y = cy + Math.sin(a * Math.PI / 180) * r.height * 0.34;
                const hit = document.elementFromPoint(x, y);
                if (hit && hit !== j && !j.contains(hit)) bad.push([a, hit.id || hit.className || hit.tagName]);
              }
              return bad;
            }""")
            check(f'the thumb stick has no dead zones at {w}x{h}', not dead, dead)
            if shots:
                page.screenshot(path=str(shots / f'hud-{w}x{h}.png'))

        # ---- controls still respond after the layout pass ----
        page.set_viewport_size({'width': 390, 'height': 844})
        page.wait_for_timeout(300)
        reachable = page.evaluate("""(ids) => ids.filter(id => {
          const el = document.getElementById(id);
          if (!el) return false;
          const r = el.getBoundingClientRect();
          if (r.width * r.height < 1) return false;
          const hit = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2);
          return !!hit && (hit === el || el.contains(hit) || hit.contains(el));
        })""", ['nomadQuickBtn', 'joy', 'tabs'])
        check('key HUD controls are on top and tappable', len(reachable) == 3, reachable)

        check('no page errors during the whole session', not errors, errors[:3])
        browser.close()

    print('\n' + json.dumps({'pass': sum(r[0] == 'PASS' for r in results),
                             'fail': sum(r[0] == 'FAIL' for r in results)}))
    return 0 if all(r[0] == 'PASS' for r in results) else 1


if __name__ == '__main__':
    ap = argparse.ArgumentParser()
    ap.add_argument('--shots', type=Path, default=None)
    sys.exit(run(ap.parse_args().shots))
