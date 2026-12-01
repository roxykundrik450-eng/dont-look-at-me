import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { chromium } from 'playwright';

const ROOT = process.cwd();
const SHOT_DIR =
  process.env.SHOT_DIR ||
  path.resolve(ROOT, 'test-results/e2e-shots');
fs.mkdirSync(SHOT_DIR, { recursive: true });

function startPreviewServer(port) {
  return new Promise((resolve, reject) => {
    const proc = spawn(
      'npx',
      ['vite', 'preview', '--host', '127.0.0.1', '--port', String(port), '--strictPort'],
      {
        cwd: ROOT,
        stdio: ['ignore', 'pipe', 'pipe'],
      }
    );
    let started = false;
    const onData = (chunk) => {
      const text = chunk.toString();
      if (!started && text.includes(String(port))) {
        started = true;
        setTimeout(() => resolve(proc), 300);
      }
    };
    proc.stdout.on('data', onData);
    proc.stderr.on('data', onData);
    proc.on('exit', (code) => {
      if (!started) reject(new Error(`vite preview exited early with code ${code}`));
    });
    setTimeout(() => {
      if (!started) {
        started = true;
        resolve(proc);
      }
    }, 4500);
  });
}

async function run() {
  const port = 4177;
  const server = await startPreviewServer(port);
  const url = `http://127.0.0.1:${port}/`;

  const consoleErrors = [];
  const pageErrors = [];

  const chromePath = '/usr/bin/google-chrome';
  const browser = await chromium.launch({
    ...(fs.existsSync(chromePath) ? { executablePath: chromePath } : { channel: 'chromium' }),
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-dev-shm-usage',
      '--use-gl=angle',
      '--use-angle=swiftshader',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
      '--autoplay-policy=no-user-gesture-required',
    ],
  });

  try {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
    const snap = async (name) => {
      await page.evaluate(
        () =>
          new Promise((res) =>
            requestAnimationFrame(() =>
              requestAnimationFrame(() => {
                window.__GAME_TEST__?.setRenderFrozen?.(true);
                res();
              })
            )
          )
      );
      await page.screenshot({ path: path.join(SHOT_DIR, name), timeout: 60000, animations: 'disabled' });
      await page.evaluate(() => window.__GAME_TEST__?.setRenderFrozen?.(false));
    };
    page.on('console', (msg) => {
      if (msg.type() === 'error') consoleErrors.push(msg.text());
    });
    page.on('pageerror', (err) => {
      pageErrors.push(err.message || String(err));
    });

    await page.goto(url, { waitUntil: 'networkidle' });
    await page.waitForTimeout(700);

    // Verify zero debug panel by default
    const debugVisibleDefault = await page.locator('#debug-panel').count();
    if (debugVisibleDefault !== 0) {
      throw new Error('Debug panel must be hidden by default without ?debug=1');
    }

    // Capture atmospheric title screen first
    await snap('00_title_screen.png');

    // Start game via button
    await page.click('#btn-start-game');
    await page.waitForTimeout(850);

    // Verify Space does NOT scroll page (D-015)
    const scrollBefore = await page.evaluate(() => window.scrollY);
    await page.keyboard.down('Space');
    await page.waitForTimeout(350);
    await page.keyboard.up('Space');
    const scrollAfter = await page.evaluate(() => window.scrollY);
    if (scrollBefore !== 0 || scrollAfter !== 0) {
      throw new Error(`Space caused page scroll: before=${scrollBefore}, after=${scrollAfter}`);
    }

    // Verify Pause & Accessibility Menu opens with Esc and has safe keys (no Shift/Ctrl)
    await page.keyboard.press('Escape');
    await page.waitForTimeout(250);
    const stealthKeyLabel = await page.locator('#rebind-stealth').textContent();
    const lightKeyLabel = await page.locator('#rebind-light').textContent();
    if (stealthKeyLabel !== 'J' || lightKeyLabel !== 'K') {
      throw new Error(`Unexpected default keybinds: stealth=${stealthKeyLabel}, light=${lightKeyLabel}`);
    }
    await page.keyboard.press('Escape');
    await page.waitForTimeout(350);

    // 1. Act 1A Empty Classroom Tutorial (move near lamp & hold Light to show concentric warm ripples!)
    await page.evaluate(() => window.__GAME_TEST__.setPlayerPos(0, -65));
    await page.keyboard.down('KeyK');
    await page.waitForTimeout(750);
    await snap('01_act1a_empty_classroom.png');
    await page.waitForTimeout(850);
    await page.keyboard.up('KeyK');
    await page.waitForTimeout(350);

    // 2. Act 1B Lecture Hall & Corridor (wall-occluded red gaze cones + pillar shadow + TA)
    await page.evaluate(() => {
      window.__GAME_TEST__.jump('act1b');
      window.__GAME_TEST__.setPlayerPos(-90, 145);
    });
    await page.waitForTimeout(650);
    await snap('02_act1b_lecture_gaze.png');

    // 3. Act 2 Party Stage 0.9s Struggle-Sputter (D-019)
    await page.evaluate(() => window.__GAME_TEST__.stepAct2SputterDemo());
    await page.waitForTimeout(300);
    await snap('03_act2_party_sputter.png');

    // 4. Act 3 Corridor Choke-Point (narrowing East door + unavoidable Roommate heavy box pointing West)
    await page.evaluate(() => {
      window.__GAME_TEST__.jump('act3');
      window.__GAME_TEST__.setPlayerPos(-55, 0);
    });
    await page.waitForTimeout(2200); // wait past opening pan so player + roommate + corridor sightline frame cleanly
    await snap('04_act3_chokepoint.png');

    // 5. Act 3 Cold White Room 4-second sequence (D-017)
    await page.evaluate(() => window.__GAME_TEST__.jump('act3_cold'));
    await page.waitForTimeout(260); // capture while closing slit visibly reveals roommate walking away + indifferent cold beam
    await snap('05_act3_cold_room.png');

    // 6. Act 4A Graduation Corridor (Captain stairwell + Roommate cooled distance + TA)
    await page.evaluate(() => {
      window.__GAME_TEST__.jump('act4a');
      window.__GAME_TEST__.setPlayerPos(0, -85);
    });
    await page.waitForTimeout(450);
    await snap('06_act4a_corridor_ta.png');

    // 7. Act 4B 05:00 Arena (shifting red gaze cones + Captain flank terminal + unmarked dark monumental door)
    await page.evaluate(() => {
      window.__GAME_TEST__.jump('act4b');
      window.__GAME_TEST__.setPlayerPos(0, 60);
    });
    await page.waitForTimeout(450);
    await snap('07_act4b_arena_0500.png');

    // 8. Finale Reveal Close-Up (D-018: 9 cracks lit on monumental dark door, including crooked Act 2 crack!)
    await page.evaluate(() => window.__GAME_TEST__.triggerFinaleRevealAtMidpoint(9));
    await page.waitForTimeout(450);
    await snap('08_finale_cracks_reveal.png');

    // 9. Promptless Extended Epilogue Corridor (D-013: ZERO UI, larger distant dark door + solitary red beam)
    await page.evaluate(() => window.__GAME_TEST__.jump('epilogue'));
    await page.waitForTimeout(500);
    await snap('09_epilogue_corridor.png');

    // Verify spontaneous Light in Epilogue triggers instant crisp 'ka' cut to credits
    await page.waitForTimeout(350); // ensure epilogueGraceTimer > 0.65s even under software SwiftShader
    await page.keyboard.press('Space');
    await page.waitForFunction(
      () => window.__GAME_TEST__.getState().act4Phase === 'credits',
      null,
      { timeout: 4000 }
    );
    const epState = await page.evaluate(() => window.__GAME_TEST__.getState());
    if (epState.act4Phase !== 'credits') {
      throw new Error(`Expected spontaneous epilogue light to enter credits, got phase=${epState.act4Phase}`);
    }

    // Verify ?debug=1 mounts debug panel properly (release prior WebGL context cleanly first)
    await page.goto('about:blank');
    await page.waitForTimeout(150);
    await page.goto(`${url}?debug=1`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(400);
    const debugPanelCount = await page.locator('#debug-panel').count();
    if (debugPanelCount !== 1) {
      throw new Error('Expected #debug-panel to mount when ?debug=1 is present');
    }

    if (consoleErrors.length > 0 || pageErrors.length > 0) {
      throw new Error(
        `Runtime errors detected!\nConsole: ${JSON.stringify(consoleErrors)}\nPage: ${JSON.stringify(pageErrors)}`
      );
    }

    console.log('E2E_PASS', JSON.stringify({
      screenshots: fs.readdirSync(SHOT_DIR).sort(),
      consoleErrors: 0,
      pageErrors: 0,
      spaceScrollDelta: scrollAfter - scrollBefore,
      defaultKeys: { stealth: stealthKeyLabel, light: lightKeyLabel },
      epilogueCutToCredits: epState.act4Phase === 'credits',
      debugPanelDefaultOff: true,
      debugPanelQueryOn: true,
    }));
  } finally {
    await browser.close();
    server.kill('SIGKILL');
  }
  process.exit(0);
}

run().catch((err) => {
  console.error('E2E_FAIL:', err);
  process.exit(1);
});
