/**
 * Simple icon generator for development
 * Creates basic colored square PNG icons
 *
 * For production, replace these with proper designed icons
 */

import { writeFileSync, mkdirSync, existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const iconsDir = resolve(__dirname, '../public/icons');

// Ensure icons directory exists
if (!existsSync(iconsDir)) {
  mkdirSync(iconsDir, { recursive: true });
}

// Create a simple PNG icon (solid blue square with bookmark shape)
// This creates a minimal valid PNG file
function createMinimalPng(size) {
  // PNG signature
  const signature = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);

  // IHDR chunk (image header)
  const ihdrData = Buffer.alloc(13);
  ihdrData.writeUInt32BE(size, 0);  // width
  ihdrData.writeUInt32BE(size, 4);  // height
  ihdrData.writeUInt8(8, 8);        // bit depth
  ihdrData.writeUInt8(2, 9);        // color type (RGB)
  ihdrData.writeUInt8(0, 10);       // compression
  ihdrData.writeUInt8(0, 11);       // filter
  ihdrData.writeUInt8(0, 12);       // interlace

  const ihdrChunk = createChunk('IHDR', ihdrData);

  // Create image data (blue square with simple bookmark icon)
  const rawData = [];
  const bgColor = [59, 130, 246]; // Blue #3B82F6
  const fgColor = [255, 255, 255]; // White

  for (let y = 0; y < size; y++) {
    rawData.push(0); // Filter byte
    for (let x = 0; x < size; x++) {
      // Simple bookmark shape
      const relX = x / size;
      const relY = y / size;

      // Bookmark boundaries (centered, 60% width, 80% height)
      const inBookmark =
        relX >= 0.2 && relX <= 0.8 &&
        relY >= 0.1 && relY <= 0.9 &&
        // Triangle cutout at bottom
        !(relY > 0.7 && Math.abs(relX - 0.5) < (relY - 0.7) * 1.5);

      const color = inBookmark ? fgColor : bgColor;
      rawData.push(...color);
    }
  }

  // Compress with zlib (deflate)
  const zlib = await import('zlib');
  const compressed = zlib.deflateSync(Buffer.from(rawData));

  const idatChunk = createChunk('IDAT', compressed);

  // IEND chunk
  const iendChunk = createChunk('IEND', Buffer.alloc(0));

  return Buffer.concat([signature, ihdrChunk, idatChunk, iendChunk]);
}

function createChunk(type, data) {
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);

  const typeBuffer = Buffer.from(type);
  const crc = crc32(Buffer.concat([typeBuffer, data]));
  const crcBuffer = Buffer.alloc(4);
  crcBuffer.writeUInt32BE(crc);

  return Buffer.concat([length, typeBuffer, data, crcBuffer]);
}

// CRC32 implementation
function crc32(buffer) {
  let crc = 0xffffffff;
  const table = makeCrcTable();

  for (let i = 0; i < buffer.length; i++) {
    crc = (crc >>> 8) ^ table[(crc ^ buffer[i]) & 0xff];
  }

  return (crc ^ 0xffffffff) >>> 0;
}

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

// Generate icons
const sizes = [16, 32, 48, 128];

console.log('Generating icons...');
for (const size of sizes) {
  try {
    const png = await createMinimalPng(size);
    const path = resolve(iconsDir, `icon-${size}.png`);
    writeFileSync(path, png);
    console.log(`Created icon-${size}.png`);
  } catch (err) {
    console.error(`Failed to create icon-${size}.png:`, err.message);
  }
}

console.log('Done!');
