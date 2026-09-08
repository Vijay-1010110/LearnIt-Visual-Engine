import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'C:\\Users\\Vijay\\.gemini\\antigravity\\brain\\33247e2d-7245-484c-b22e-9571bee975fb';

const targets = [
  {
    name: 'learnhub_chapter5_assets_explore.png',
    url: 'http://localhost:3000/dummy_lms_website/index.html?c=5&l=0&s=0',
    delay: 2000
  },
  {
    name: 'learnhub_chapter5_assets_predict.png',
    url: 'http://localhost:3000/dummy_lms_website/index.html?c=5&l=0&s=1',
    delay: 2000
  }
];

console.log('Capturing STEM Asset Library screenshots...');

for (const target of targets) {
  const outFile = path.join(outDir, target.name);
  const tempProfile = path.join('d:\\Antigravity projects\\LearnIt visual Engine', '.temp_chrome_' + Date.now() + Math.random().toString(36).substring(2, 6));
  const cmd = `"${chromePath}" --headless=new --disable-gpu --screenshot="${outFile}" --window-size=1240,840 --user-data-dir="${tempProfile}" --virtual-time-budget=${target.delay} "${target.url}"`;
  
  try {
    execSync(cmd, { stdio: 'inherit', timeout: 15000 });
    console.log(`✓ Saved: ${target.name} (${fs.statSync(outFile).size} bytes)`);
  } catch (err) {
    console.error(`✗ Error capturing ${target.name}:`, err.message);
  } finally {
    try {
      fs.rmSync(tempProfile, { recursive: true, force: true });
    } catch (e) {}
  }
}

console.log('Done!');
