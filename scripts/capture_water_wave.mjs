import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'C:\\Users\\Vijay\\.gemini\\antigravity\\brain\\33247e2d-7245-484c-b22e-9571bee975fb';

const outFile = path.join(outDir, 'water_wave_simulation.png');
const tempProfile = path.join('d:\\Antigravity projects\\LearnIt visual Engine', '.temp_chrome_' + Date.now());
const cmd = `"${chromePath}" --headless=new --disable-gpu --screenshot="${outFile}" --window-size=1240,780 --user-data-dir="${tempProfile}" --virtual-time-budget=2000 "http://localhost:3000/examples/water_waves.html"`;

try {
  execSync(cmd, { stdio: 'inherit', timeout: 15000 });
  console.log(`✓ Saved: water_wave_simulation.png (${fs.statSync(outFile).size} bytes)`);
} catch (err) {
  console.error(`✗ Error:`, err.message);
} finally {
  try {
    fs.rmSync(tempProfile, { recursive: true, force: true });
  } catch (e) {}
}
