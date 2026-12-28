#!/usr/bin/env node
/**
 * Rebuild portable/link-pro-brain from the living brain/ folder.
 * Keeps loader files in the pack. Rewrites LINK-PRO-BRAIN.md.
 */
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const pack = path.join(root, 'portable', 'link-pro-brain');
const brainSrc = path.join(root, 'brain');
const brandSrc = path.join(root, 'assets', 'brand');

const order = [
  'brain/brain.md',
  'brain/brand/brand.md',
  'brain/brand/style_token/colors.md',
  'brain/brand/style_token/typography.md',
  'brain/brand/style_token/spacing.md',
  'brain/brand/style_token/motion.md',
  'brain/brand/refs/logos.md',
  'brain/brand/refs/imagery.md',
  'brain/brand/page-patterns.md',
  'brain/brand/sub-brands.md',
  'brain/voice/voice.md',
  'brain/voice/examples.md',
  'brain/voice/social.md',
  'brain/voice/legacy-site.md',
  'brain/about/about.md',
  'brain/about/people.md',
  'brain/about/people-offsite.md',
  'brain/customers/customers.md',
  'brain/customers/audiences.md',
  'brain/customers/testimonials.md',
  'brain/services/services.md',
  'brain/services/current.md',
  'brain/services/past.md',
  'brain/services/ideas.md',
];

function copyDir(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const from = path.join(src, entry.name);
    const to = path.join(dest, entry.name);
    if (entry.isDirectory()) copyDir(from, to);
    else fs.copyFileSync(from, to);
  }
}

fs.rmSync(path.join(pack, 'brain'), { recursive: true, force: true });
copyDir(brainSrc, path.join(pack, 'brain'));

fs.mkdirSync(path.join(pack, 'assets', 'brand'), { recursive: true });
for (const file of fs.readdirSync(brandSrc)) {
  if (file.endsWith('.svg')) {
    fs.copyFileSync(path.join(brandSrc, file), path.join(pack, 'assets', 'brand', file));
  }
}

const instructions = fs.readFileSync(path.join(pack, 'INSTRUCTIONS.md'), 'utf8').trim();
const parts = [
  '# LINK Pro brain, single file',
  '',
  'This file is the full company brain in one document for tools that can only read one upload.',
  'Follow the instructions below, then use the sections that match the request.',
  'Snapshot date: 2026-12-19.',
  '',
  instructions,
  '',
];

for (const rel of order) {
  const text = fs.readFileSync(path.join(pack, rel), 'utf8').trim();
  parts.push('---', '', `<!-- source: ${rel} -->`, '', text, '');
}

fs.writeFileSync(path.join(pack, 'LINK-PRO-BRAIN.md'), parts.join('\n') + '\n');
console.log('Rebuilt portable/link-pro-brain');
