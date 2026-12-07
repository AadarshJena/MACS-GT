"""Browser/HTTP regression checks for the Trackmania calendar. Needs Python Playwright + Edge.

Run from the repository root: python scripts/test_calendar.py
Screenshots are saved under ignored .local/calendar-qa/.
"""
from datetime import date, timedelta
from pathlib import Path
from subprocess import Popen
from time import monotonic, sleep
from urllib.parse import parse_qs, urlparse
from urllib.request import urlopen
import re

from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / '.local' / 'calendar-qa'
BASE = 'http://127.0.0.1:3099'
DATES = ['2027-01-26', '2027-02-02', '2027-02-09', '2027-02-16']
GROUP = 'https://groupme.com/join_group/118019435/qT4XIPmv'
FORM = 'https://docs.google.com/forms/d/1scISAU35S8SRatS_LRov-f5QKVNqRLg_BHPDNO-BBR4/viewform?usp=sf_link'


def check_ics(data):
    assert b'\r\n' in data and b'\n' not in data.replace(b'\r\n', b'')
    assert all(len(line) <= 75 for line in data.split(b'\r\n'))
    text = re.sub(r'\r\n[ \t]', '', data.decode())
    events = re.findall(r'BEGIN:VEVENT\r\n(.*?)END:VEVENT', text, re.S)
    assert len(events) == 4
    uids = []
    for number, (block, day) in enumerate(zip(events, DATES), 1):
        start = date.fromisoformat(day)
        assert start.weekday() == 1, 'All workshop dates must be Tuesdays'
        assert f'DTSTART;VALUE=DATE:{start:%Y%m%d}' in block
        assert f'DTEND;VALUE=DATE:{start + timedelta(days=1):%Y%m%d}' in block
        assert f'SUMMARY:MACS@GT Trackmania RL - Session {number}' in block
        assert 'Time and location TBA' in block
        assert 'STATUS:TENTATIVE' in block and 'TRANSP:TRANSPARENT' in block
        assert 'ATTENDEE:' not in block and 'BEGIN:VALARM' not in block
        uids.append(re.search(r'^UID:(.+)', block, re.M).group(1))
    assert len(set(uids)) == 4


OUT.mkdir(parents=True, exist_ok=True)
server = Popen(['node', 'scripts/serve.mjs', '--port', '3099'], cwd=ROOT)
try:
    deadline = monotonic() + 10
    while True:
        if server.poll() is not None:
            raise RuntimeError('Test server failed to start')
        try:
            with urlopen(BASE + '/events.html', timeout=1) as response:
                assert response.status == 200
            break
        except OSError:
            if monotonic() >= deadline:
                raise
            sleep(0.1)
    with urlopen(BASE + '/trackmania-rl.ics') as response:
        assert response.headers.get_content_type() == 'text/calendar'
        check_ics(response.read())

    with sync_playwright() as p:
        browser = p.chromium.launch(channel='msedge', headless=True)
        for width in [1440, 390, 360]:
            for theme in ['light', 'dark']:
                context = browser.new_context(viewport={'width': width, 'height': 1000}, color_scheme=theme,
                                              reduced_motion='reduce')
                # Keep the test deterministic/offline; external destinations are checked separately.
                context.route(re.compile(r'^https?://(?!127\.0\.0\.1:3099(?:/|$))'), lambda route: route.abort())
                page = context.new_page()
                errors = []
                page.on('pageerror', lambda error: errors.append(str(error)))
                page.goto(BASE + '/events.html', wait_until='networkidle')
                page.locator('.event-calendar').scroll_into_view_if_needed()
                expect(page.locator('#calendar-month-title')).to_have_text('January 2027')
                assert page.locator('.calendar-session time').evaluate_all('(items) => items.map(i => i.dateTime)') == DATES
                expect(page.locator('[data-calendar-previous]')).to_be_disabled()
                expect(page.locator('.calendar-grid a')).to_have_count(1)
                # January 26 belongs in the Tuesday column (Sunday is cell 0).
                assert page.locator('.calendar-grid a').evaluate('(a) => a.closest("td").cellIndex') == 2
                page.locator('[data-calendar-next]').click()
                expect(page.locator('#calendar-month-title')).to_have_text('February 2027')
                expect(page.locator('.calendar-grid a')).to_have_count(3)
                expect(page.locator('[data-calendar-next]')).to_be_disabled()
                assert page.locator('.calendar-grid a').evaluate_all('(items) => items.every(a => a.closest("td").cellIndex === 2)')
                page.locator('.calendar-grid a[href="#trackmania-rl-3"]').click()
                expect(page).to_have_url(re.compile(r'#trackmania-rl-3$'))
                expect(page.locator('#trackmania-rl-3')).to_be_focused()
                for number, link in enumerate(page.locator('.calendar-session a').all()):
                    query = parse_qs(urlparse(link.get_attribute('href')).query)
                    start = date.fromisoformat(DATES[number])
                    assert query['dates'] == [f'{start:%Y%m%d}/{start + timedelta(days=1):%Y%m%d}']
                    assert query['ctz'] == ['America/New_York']
                with page.expect_download() as download_info:
                    page.get_by_role('link', name='Download all four dates (.ics)').click()
                download = download_info.value
                assert download.suggested_filename == 'trackmania-rl.ics'
                check_ics(Path(download.path()).read_bytes())
                assert page.evaluate('document.documentElement.scrollWidth <= innerWidth'), f'Overflow {width}/{theme}'
                page.locator('.event-calendar').scroll_into_view_if_needed()
                page.screenshot(path=str(OUT / f'events-{width}-{theme}.png'), full_page=True)
                assert not errors, errors
                context.close()
        # Channels must match the user's exact supplied links on every page.
        context = browser.new_context(java_script_enabled=False, viewport={'width': 390, 'height': 900})
        context.route(re.compile(r'^https?://(?!127\.0\.0\.1:3099(?:/|$))'), lambda route: route.abort())
        page = context.new_page()
        for name in ['index', 'about', 'events', 'resources', 'join', '404']:
            page.goto(BASE + '/' + name + '.html', wait_until='networkidle')
            assert page.locator(f'.footer a[href="{GROUP}"]').count() == 1, name
            assert page.locator(f'.footer a[href="{FORM}"]').count() == 1, name
        page.goto(BASE + '/events.html', wait_until='networkidle')
        expect(page.locator('.calendar-month')).to_be_hidden()
        expect(page.locator('.calendar-session')).to_have_count(4)
        expect(page.locator('.calendar-session').first).to_be_visible()
        expect(page.get_by_role('link', name='Download all four dates (.ics)')).to_be_visible()
        context.close()
        # The initial month advances correctly in New York, independent of browser timezone.
        for instant, expected in [('2027-02-03T04:59:00Z', 'February 2027'),
                                  ('2027-03-01T12:00:00Z', 'February 2027')]:
            context = browser.new_context(timezone_id='Pacific/Auckland')
            context.route(re.compile(r'^https?://(?!127\.0\.0\.1:3099(?:/|$))'), lambda route: route.abort())
            page = context.new_page()
            page.clock.set_fixed_time(instant)
            page.goto(BASE + '/events.html', wait_until='networkidle')
            expect(page.locator('#calendar-month-title')).to_have_text(expected)
            context.close()
        browser.close()
    print('PASS: four Tuesday dates, calendar navigation/anchors, Google date links, ICS download/MIME/format,')
    print('      six mobile/desktop theme layouts, no JS errors/overflow, no-JS agenda, timezone handling, and exact channel URLs.')
    print('Screenshots:', OUT)
finally:
    server.terminate()
    server.wait(timeout=10)
