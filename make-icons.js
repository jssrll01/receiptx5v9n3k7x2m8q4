const fs = require('fs');
const path = require('path');

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="512" height="512">
  <rect width="512" height="512" rx="96" fill="#ffffff"/>
  <g transform="translate(96, 64) scale(13.33)" fill="none" stroke="#2563eb" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
    <path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1z"/>
    <line x1="8" y1="7" x2="16" y2="7"/>
    <line x1="8" y1="11" x2="16" y2="11"/>
    <line x1="8" y1="15" x2="13" y2="15"/>
  </g>
</svg>`;

// Ensure public dir exists
if (!fs.existsSync('public')) fs.mkdirSync('public');

// Write SVG (as a fallback icon)
fs.writeFileSync(path.join('public', 'icon.svg'), svg);

console.log('✓ icon.svg written to public/');
console.log('');
console.log('Now generate PNGs:');
console.log('  Option A (sharp-cli):');
console.log('    npx sharp-cli --input public/icon.svg --output public/icon-192.png resize 192 192');
console.log('    npx sharp-cli --input public/icon.svg --output public/icon-512.png resize 512 512');
console.log('');
console.log('  Option B (online, quickest):');
console.log('    1. Go to https://realfavicongenerator.net');
console.log('    2. Upload public/icon.svg');
console.log('    3. Download and place icon-192.png + icon-512.png in public/');
