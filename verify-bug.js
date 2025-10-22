#!/usr/bin/env node

/**
 * Verification script to check if the Sentry + Module Federation bug is present.
 *
 * Checks if loadShare files exist in both builds.
 *
 * Exit codes:
 *   0 - Both builds have loadShare files (no bug)
 *   1 - Bug is present (loadShare missing when telemetry ON)
 *   2 - Build directories not found
 */

import { glob } from 'glob';
import { existsSync } from 'fs';
import { resolve } from 'path';

const BUILD_DIR_OFF = resolve(process.cwd(), 'host/dist-telemetry-off');
const BUILD_DIR_ON = resolve(process.cwd(), 'host/dist-telemetry-on');
const LOAD_SHARE_PATTERN = '**/host__loadShare__*__loadShare__*.js';
const ALL_JS_PATTERN = '**/*.js';

console.log('🔍 Analyzing build outputs...\n');

// Check if build directories exist
if (!existsSync(BUILD_DIR_OFF)) {
  console.error('❌ Error: Build directory not found at:', BUILD_DIR_OFF);
  console.error('   Run the test-reproduction script first.\n');
  process.exit(2);
}

if (!existsSync(BUILD_DIR_ON)) {
  console.error('❌ Error: Build directory not found at:', BUILD_DIR_ON);
  console.error('   Run the test-reproduction script first.\n');
  process.exit(2);
}

// Count all JS files in both builds
const allJsFilesOff = glob.sync(ALL_JS_PATTERN, {
  cwd: BUILD_DIR_OFF,
  nodir: true
});

const allJsFilesOn = glob.sync(ALL_JS_PATTERN, {
  cwd: BUILD_DIR_ON,
  nodir: true
});

// Find loadShare files in both builds
const loadShareFilesOff = glob.sync(LOAD_SHARE_PATTERN, {
  cwd: BUILD_DIR_OFF,
  nodir: true
});

const loadShareFilesOn = glob.sync(LOAD_SHARE_PATTERN, {
  cwd: BUILD_DIR_ON,
  nodir: true
});

console.log('📊 Build Statistics:');
console.log(`   Telemetry OFF: ${allJsFilesOff.length} JS files`);
console.log(`   Telemetry ON:  ${allJsFilesOn.length} JS files`);
console.log(`   Difference:    ${allJsFilesOff.length - allJsFilesOn.length} fewer files with telemetry ON`);
console.log('');

console.log('📁 Telemetry OFF build (dist-telemetry-off):');
if (loadShareFilesOff.length > 0) {
  console.log('   ✅ LoadShare files found:');
  loadShareFilesOff.forEach(file => console.log(`      - ${file}`));
} else {
  console.log('   ❌ No loadShare files found');
}
console.log('');

console.log('📁 Telemetry ON build (dist-telemetry-on):');
if (loadShareFilesOn.length > 0) {
  console.log('   ✅ LoadShare files found:');
  loadShareFilesOn.forEach(file => console.log(`      - ${file}`));
} else {
  console.log('   ❌ No loadShare files found');
}
console.log('');

// Determine if bug is present
if (loadShareFilesOff.length > 0 && loadShareFilesOn.length === 0) {
  console.log('❌ BUG REPRODUCED!');
  console.log('   LoadShare files exist with telemetry OFF but are MISSING with telemetry ON.');
  console.log('   This breaks module federation\'s shared module loading.\n');
  console.log('💡 Workaround: Set telemetry: false in the Sentry plugin config.\n');
  process.exit(1);
}

if (loadShareFilesOff.length > 0 && loadShareFilesOn.length > 0) {
  console.log('✅ NO BUG!');
  console.log('   LoadShare files exist in both builds.\n');
  process.exit(0);
}

if (loadShareFilesOff.length === 0) {
  console.log('⚠️  WARNING: No loadShare files found in either build.');
  console.log('   This might indicate a different issue.\n');
  process.exit(0);
}

console.log('✅ NO BUG!');
console.log('   LoadShare files present in both builds.\n');
process.exit(0);
