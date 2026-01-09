/**
 * Generate simple PNG icons for the Chrome extension
 * Run with: node scripts/generate-icons.cjs
 */

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const iconsDir = path.resolve(__dirname, '../public/icons');

// Ensure icons directory exists
if (!fs.existsSync(iconsDir)) {
  fs.mkdirSync(iconsDir, { recursive: true });
}

// CRC32 implementation for PNG chunks
function makeCrcTable() {
  const table = new Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) {
      c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    }
    table[n] = c;
  }
  return table;
}

const crcTable = makeCrcTable();

function crc32(buffer) {
  let crc = 0xffffffff;
  for (let i = 0; i < buffer.length; i++) {
    crc = (crc >>> 8) ^ crcTable[(crc ^ buffer[i]) & 0xff];
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function createChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const typeBuffer = Buffer.from(type);
  const crcBuffer = Buffer.alloc(4);
  crcBuffer.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, crcBuffer]);
}

function createPngIcon(size) {
  // PNG signature
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  // IHDR chunk
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(size, 0);  // width
  ihdrData.writeUInt32BE(size, 4);  // height
  ihdrData.writeUInt8(8, 8);        // bit depth
  ihdrData.writeUInt8(6, 9);        // color type (RGBA)
  ihdrData.writeUInt8(0, 10);       // compression
  ihdrData.writeUInt8(0, 11);       // filter
  ihdrData.writeUInt8(0, 12);       // interlace
  const ihdrChunk = createChunk('IHDR', ihdrData);

  // Create image data - blue rounded square with bookmark icon
  const rawData = [];
  const bgColor = [59, 130, 246, 255];  // Blue #3B82F6
  const fgColor = [255, 255, 255, 255]; // White
  const transparent = [0, 0, 0, 0];

  const cornerRadius = Math.floor(size * 0.15);

  for (let y = 0; y < size; y++) {
    rawData.push(0); // Filter byte for each row
    for (let x = 0; x < size; x++) {
      // Check if in rounded corner
      let inBounds = true;

      // Top-left corner
      if (x < cornerRadius && y < cornerRadius) {
        const dx = cornerRadius - x;
        const dy = cornerRadius - y;
        inBounds = dx * dx + dy * dy <= cornerRadius * cornerRadius;
      }
      // Top-right corner
      else if (x >= size - cornerRadius && y < cornerRadius) {
        const dx = x - (size - cornerRadius - 1);
        const dy = cornerRadius - y;
        inBounds = dx * dx + dy * dy <= cornerRadius * cornerRadius;
      }
      // Bottom-left corner
      else if (x < cornerRadius && y >= size - cornerRadius) {
        const dx = cornerRadius - x;
        const dy = y - (size - cornerRadius - 1);
        inBounds = dx * dx + dy * dy <= cornerRadius * cornerRadius;
      }
      // Bottom-right corner
      else if (x >= size - cornerRadius && y >= size - cornerRadius) {
        const dx = x - (size - cornerRadius - 1);
        const dy = y - (size - cornerRadius - 1);
        inBounds = dx * dx + dy * dy <= cornerRadius * cornerRadius;
      }

      if (!inBounds) {
        rawData.push(...transparent);
        continue;
      }

      // Bookmark shape coordinates (relative to size)
      const relX = x / size;
      const relY = y / size;

      // Bookmark boundaries
      const bookmarkLeft = 0.25;
      const bookmarkRight = 0.75;
      const bookmarkTop = 0.12;
      const bookmarkBottom = 0.88;
      const notchDepth = 0.15;

      const inBookmark =
        relX >= bookmarkLeft &&
        relX <= bookmarkRight &&
        relY >= bookmarkTop &&
        relY <= bookmarkBottom &&
        // Triangle notch at bottom
        !(
          relY > bookmarkBottom - notchDepth &&
          Math.abs(relX - 0.5) < (relY - (bookmarkBottom - notchDepth)) * 1.67
        );

      rawData.push(...(inBookmark ? fgColor : bgColor));
    }
  }

  // Compress with zlib
  const compressed = zlib.deflateSync(Buffer.from(rawData), { level: 9 });
  const idatChunk = createChunk('IDAT', compressed);

  // IEND chunk
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

// Generate icons
const sizes = [16, 32, 48, 128];

console.log('Generating PNG icons...');
for (const size of sizes) {
  try {
    const png = createPngIcon(size);
    const filePath = path.resolve(iconsDir, `icon-${size}.png`);
    fs.writeFileSync(filePath, png);
    console.log(`Created icon-${size}.png (${png.length} bytes)`);
  } catch (err) {
    console.error(`Failed to create icon-${size}.png:`, err.message);
  }
}

console.log('Done!');
