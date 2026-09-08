import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';

const chromePath = 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';
const outDir = 'C:\\Users\\Vijay\\.gemini\\antigravity\\brain\\33247e2d-7245-484c-b22e-9571bee975fb';

const targets = [
  {
    name: 'learnhub_step1_explore.png',
    url: 'http://localhost:3000/dummy_lms_website/index.html?c=0&l=0&s=0',
    delay: 1500
  },
  {
    name: 'learnhub_step2_predict.png',
    url: 'http://localhost:3000/dummy_lms_website/index.html?c=0&l=0&s=1',
    delay: 1500
  },
  {
    name: 'learnhub_step2_verified.png',
    url: 'http://localhost:3000/dummy_lms_website/index.html?c=0&l=0&s=1&autoselect=opt_0c&autocheck=true',
    delay: 2000
  },
  {
    name: 'learnhub_step3_scrubber_active.png',
    url: 'http://localhost:3000/dummy_lms_website/index.html?c=0&l=0&s=2&sliderVal=8',
    delay: 2000
  },
  {
    name: 'learnhub_step3_scrubber_t3.png',
    url: 'http://localhost:3000/dummy_lms_website/index.html?c=0&l=0&s=2&sliderVal=3',
    delay: 2000
  },
  {
    name: 'learnhub_step3_verified.png',
    url: 'http://localhost:3000/dummy_lms_website/index.html?c=0&l=0&s=2&sliderVal=5.8&autoselect=opt_0g&autocheck=true',
    delay: 2500
  }
];

console.log('Capturing LearnHub Inspired Redesign screenshots...');

for (const target of targets) {
  const outFile = path.join(outDir, target.name);
  const tempProfile = path.join('d:\\Antigravity projects\\LearnIt visual Engine', '.temp_chrome_' + Date.now() + Math.random().toString(36).substring(2, 6));
  const cmd = `"${chromePath}" --headless=new --disable-gpu --screenshot="${outFile}" --window-size=1200,820 --user-data-dir="${tempProfile}" --virtual-time-budget=${target.delay} "${target.url}"`;
  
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

console.log('All screenshots captured successfully!');
