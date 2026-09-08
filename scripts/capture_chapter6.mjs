import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'C:\\Users\\Vijay\\.gemini\\antigravity\\brain\\33247e2d-7245-484c-b22e-9571bee975fb';

const steps = [
  {
    name: 'learnhub_chapter6_step3_verified.png',
    url: 'http://localhost:3000/dummy_lms_website/index.html?c=6&l=0&s=2&autoselect=opt_6_inv_a&autocheck=true',
    delay: 2000
  }
];

for (const step of steps) {
  const outFile = path.join(outDir, step.name);
  const tempProfile = path.join('d:\\Antigravity projects\\LearnIt visual Engine', '.temp_chrome_' + Date.now());
  const cmd = `"${chromePath}" --headless=new --disable-gpu --screenshot="${outFile}" --window-size=1280,820 --user-data-dir="${tempProfile}" --virtual-time-budget=${step.delay} "${step.url}"`;

  try {
    execSync(cmd, { stdio: 'inherit', timeout: 20000 });
    console.log(`✓ Saved: ${step.name} (${fs.statSync(outFile).size} bytes)`);
  } catch (err) {
    console.error(`✗ Error for ${step.name}:`, err.message);
  } finally {
    try {
      fs.rmSync(tempProfile, { recursive: true, force: true });
    } catch (e) {}
  }
}
