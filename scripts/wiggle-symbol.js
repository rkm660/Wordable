import puppeteer from 'puppeteer';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { execSync } from 'child_process';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Read the original SVG
const svgPath = path.join(__dirname, '../public/symbol.svg');
const svgContent = fs.readFileSync(svgPath, 'utf-8');

// Parse SVG to extract the path
const pathMatch = svgContent.match(/<path[^>]*d="([^"]*)"[^>]*>/);
if (!pathMatch) {
  console.error('Could not find path in SVG');
  process.exit(1);
}

const originalPath = pathMatch[1];

// Function to add wiggle to path coordinates by parsing and modifying the path string
function wigglePath(pathData, wiggleAmount, frame) {
  // Use regex to find all coordinate pairs and add wiggle
  // This handles M, L, C commands and their coordinates
  let coordIndex = 0;
  return pathData.replace(/(-?\d+\.?\d*)/g, (match, numStr) => {
    const num = parseFloat(numStr);
    if (isNaN(num)) return match;
    
    // Create smooth wiggling motion using sine waves
    // Alternate between x and y coordinates
    const isX = coordIndex % 2 === 0;
    const phase = (frame * 0.15) + (isX ? 0 : Math.PI / 2);
    const wiggle = Math.sin(phase) * wiggleAmount;
    coordIndex++;
    
    return (num + wiggle).toString();
  });
}

// Create animated SVG with static fill and animated stroke
function createAnimatedSVG(frame, totalFrames) {
  const wiggledPath = wigglePath(originalPath, 0.8, frame);
  
  // Create SVG with static filled path (inner symbol) and animated stroked path (lines)
  return `<svg width="1200" height="1200" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" version="1.1">
    <rect width="1200" height="1200" fill="#ffffff"/>
    <g transform="scale(12) translate(0.0550837516784668, 0.020965576171875)">
      <g fill="#0ea5e9">
        <g xmlns="http://www.w3.org/2000/svg" transform="translate(0,-952.36218)">
          <!-- Static filled inner symbol -->
          <path d="${originalPath}" fill="#0ea5e9" fill-opacity="1" fill-rule="nonzero" stroke="none"/>
          <!-- Animated stroked outline (lines) -->
          <path d="${wiggledPath}" fill="none" stroke="#0ea5e9" stroke-width="0.4" stroke-linecap="round" stroke-linejoin="round"/>
        </g>
      </g>
    </g>
  </svg>`;
}

async function generateGIF() {
  console.log('Starting browser...');
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });
  
  const page = await browser.newPage();
  await page.setViewport({ width: 1200, height: 1200 });
  
  const frameBuffers = [];
  const totalFrames = 60; // 60 frames for smooth animation
  const fps = 30;
  const delay = Math.round(1000 / fps / 10); // delay in centiseconds
  
  console.log(`Generating ${totalFrames} frames...`);
  
  for (let frame = 0; frame < totalFrames; frame++) {
    const animatedSVG = createAnimatedSVG(frame, totalFrames);
    
    await page.setContent(`
      <!DOCTYPE html>
      <html>
        <head>
          <style>
            body { margin: 0; padding: 0; background: white; }
            svg { display: block; }
          </style>
        </head>
        <body>${animatedSVG}</body>
      </html>
    `);
    
    const screenshot = await page.screenshot({
      type: 'png',
      omitBackground: false
    });
    
    frameBuffers.push(screenshot);
    
    if ((frame + 1) % 10 === 0) {
      console.log(`Generated ${frame + 1}/${totalFrames} frames`);
    }
  }
  
  await browser.close();
  
  console.log('Converting frames to GIF...');
  
  const outputPath = path.join(__dirname, '../public/symbol-wiggle.gif');
  const tempDir = path.join(__dirname, '../temp-frames');
  
  // Create temp directory for frames
  if (!fs.existsSync(tempDir)) {
    fs.mkdirSync(tempDir, { recursive: true });
  }
  
  // Save frames as temporary PNG files
  const framePaths = [];
  for (let i = 0; i < frameBuffers.length; i++) {
    const framePath = path.join(tempDir, `frame-${i.toString().padStart(4, '0')}.png`);
    fs.writeFileSync(framePath, frameBuffers[i]);
    framePaths.push(framePath);
  }
  
  // Use ImageMagick to create animated GIF
  try {
    // Check if ImageMagick is available (try magick first, then convert)
    let magickCmd = 'magick';
    try {
      execSync('which magick', { stdio: 'ignore' });
    } catch {
      try {
        execSync('which convert', { stdio: 'ignore' });
        magickCmd = 'convert';
      } catch {
        throw new Error('ImageMagick not found');
      }
    }
    
    // Create GIF using ImageMagick
    const delayCs = Math.round(delay); // delay in centiseconds (1/100th of a second)
    const frameGlob = path.join(tempDir, 'frame-*.png');
    const convertCmd = `${magickCmd} -delay ${delayCs} -loop 0 "${frameGlob}" "${outputPath}"`;
    
    execSync(convertCmd, { stdio: 'inherit' });
    console.log(`GIF saved to ${outputPath}`);
  } catch (error) {
    // If ImageMagick is not available, provide instructions
    console.error('Error: ImageMagick is required to create animated GIFs.');
    console.error('Please install ImageMagick:');
    console.error('  macOS: brew install imagemagick');
    console.error('  Linux: sudo apt-get install imagemagick');
    console.error('  Windows: Download from https://imagemagick.org/script/download.php');
    console.error('\nFrames have been saved to:', tempDir);
    console.error('You can manually create the GIF using ImageMagick after installation.');
    process.exit(1);
  }
  
  // Clean up temp files
  for (const framePath of framePaths) {
    if (fs.existsSync(framePath)) {
      fs.unlinkSync(framePath);
    }
  }
  if (fs.existsSync(tempDir)) {
    fs.rmdirSync(tempDir);
  }
}

generateGIF().catch(console.error);

