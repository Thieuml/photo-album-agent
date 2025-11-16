/**
 * Interactive Agent-like CLI for Testing Instructions
 * Test instruction parsing and see results in real-time
 * 
 * Usage: npm run test:cli
 */

import * as readline from 'readline';
import { InstructionParser } from '../src/services/nlp/instructionParser';
import { ParsedPreferences } from '../src/types/models';

const parser = new InstructionParser();

// Colors for terminal output
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  dim: '\x1b[2m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
};

function colorize(text: string, color: keyof typeof colors): string {
  return `${colors[color]}${text}${colors.reset}`;
}

function printHeader() {
  console.clear();
  console.log(colorize('═'.repeat(70), 'cyan'));
  console.log(colorize('  🤖 Photo Album Agent - Instruction Tester', 'bright'));
  console.log(colorize('  Test instruction parsing and see parsed preferences', 'dim'));
  console.log(colorize('═'.repeat(70), 'cyan'));
  console.log();
}

function formatPreferences(prefs: ParsedPreferences): string {
  const lines: string[] = [];

  // Context
  if (prefs.context.albumType || prefs.context.location || prefs.context.theme) {
    lines.push(colorize('📋 Context:', 'bright'));
    if (prefs.context.albumType) {
      lines.push(`   Album Type: ${colorize(prefs.context.albumType, 'green')}`);
    }
    if (prefs.context.location) {
      lines.push(`   Location: ${colorize(prefs.context.location, 'green')}`);
    }
    if (prefs.context.timePeriod) {
      lines.push(`   Time Period: ${colorize(prefs.context.timePeriod, 'green')}`);
    }
    if (prefs.context.theme) {
      lines.push(`   Theme: ${colorize(prefs.context.theme, 'green')}`);
    }
    lines.push('');
  }

  // Aesthetic
  if (prefs.aesthetic.style || prefs.aesthetic.mood) {
    lines.push(colorize('🎨 Aesthetic Style:', 'bright'));
    if (prefs.aesthetic.style) {
      lines.push(`   Style: ${colorize(prefs.aesthetic.style, 'magenta')}`);
    }
    if (prefs.aesthetic.mood) {
      lines.push(`   Mood: ${colorize(prefs.aesthetic.mood, 'magenta')}`);
    }
    if (prefs.aesthetic.colorPalette) {
      lines.push(`   Color Palette: ${colorize(prefs.aesthetic.colorPalette, 'magenta')}`);
    }
    lines.push('');
  }

  // Layouts
  const layoutEntries = Object.entries(prefs.layouts).filter(([_, value]) => value);
  if (layoutEntries.length > 0) {
    lines.push(colorize('📐 Layout Preferences:', 'bright'));
    for (const [type, layout] of layoutEntries) {
      lines.push(`   ${type}: ${colorize(layout as string, 'yellow')}`);
    }
    lines.push('');
  }

  // Content Emphasis
  const emphasisEntries = Object.entries(prefs.content.emphasis).filter(
    ([_, level]) => level !== 'medium'
  );
  if (emphasisEntries.length > 0 || prefs.content.requiredTypes.length > 0) {
    lines.push(colorize('🎯 Content Emphasis:', 'bright'));
    for (const [type, level] of emphasisEntries) {
      const levelColor = level === 'high' ? 'green' : level === 'low' ? 'red' : 'yellow';
      lines.push(`   ${type}: ${colorize(level, levelColor)}`);
    }
    if (prefs.content.requiredTypes.length > 0) {
      lines.push(`   Required Types: ${colorize(prefs.content.requiredTypes.join(', '), 'green')}`);
    }
    if (prefs.content.constraints.minPerLocation) {
      lines.push(
        `   Min per Location: ${colorize(
          prefs.content.constraints.minPerLocation.toString(),
          'yellow'
        )}`
      );
    }
    if (prefs.content.constraints.specificPeople) {
      lines.push(
        `   Specific People: ${colorize(
          prefs.content.constraints.specificPeople.join(', '),
          'green'
        )}`
      );
    }
    lines.push('');
  }

  // Organization
  lines.push(colorize('🗂️  Organization:', 'bright'));
  lines.push(`   Method: ${colorize(prefs.organization.method, 'cyan')}`);
  if (prefs.organization.mixedConfig) {
    lines.push(
      `   Mixed: ${colorize(prefs.organization.mixedConfig.primary, 'cyan')} → ${colorize(
        prefs.organization.mixedConfig.secondary,
        'cyan'
      )}`
    );
  }
  lines.push(`   Order: ${colorize(prefs.organization.order, 'cyan')}`);
  if (prefs.organization.enableChapters) {
    lines.push(`   Chapters: ${colorize('enabled', 'green')}`);
  }
  lines.push('');

  // Narrative
  if (prefs.narrative.enableStorytelling || prefs.narrative.focus) {
    lines.push(colorize('📖 Narrative:', 'bright'));
    if (prefs.narrative.enableStorytelling) {
      lines.push(`   Storytelling: ${colorize('enabled', 'green')}`);
    }
    if (prefs.narrative.focus) {
      lines.push(`   Focus: ${colorize(prefs.narrative.focus, 'magenta')}`);
    }
    if (prefs.narrative.structure) {
      lines.push(`   Structure: ${colorize(prefs.narrative.structure, 'magenta')}`);
    }
    lines.push('');
  }

  // Quality
  lines.push(colorize('⭐ Quality:', 'bright'));
  lines.push(`   Threshold: ${colorize(prefs.quality.threshold, 'yellow')}`);
  lines.push(`   Filter Duplicates: ${colorize(prefs.quality.filterDuplicates ? 'yes' : 'no', 'yellow')}`);
  if (prefs.quality.bestShotSelection) {
    lines.push(`   Best Shot Selection: ${colorize('enabled', 'green')}`);
  }
  lines.push('');

  return lines.join('\n');
}

async function testInstruction(instruction: string): Promise<void> {
  console.log();
  console.log(colorize('─'.repeat(70), 'dim'));
  console.log(colorize('📝 Instruction:', 'bright'));
  console.log(colorize(`"${instruction}"`, 'dim'));
  console.log();

  try {
    const startTime = Date.now();
    const preferences = await parser.parseInstructions(instruction);
    const duration = Date.now() - startTime;

    console.log(colorize('✅ Parsed Successfully', 'green'));
    console.log(colorize(`⏱️  Parsed in ${duration}ms`, 'dim'));
    console.log();
    console.log(formatPreferences(preferences));
    console.log(colorize('─'.repeat(70), 'dim'));
  } catch (error) {
    console.log(colorize('❌ Parsing Failed', 'red'));
    console.log(colorize(`Error: ${error instanceof Error ? error.message : String(error)}`, 'red'));
    console.log(colorize('─'.repeat(70), 'dim'));
  }
}

function showExamples() {
  console.log();
  console.log(colorize('💡 Example Instructions:', 'bright'));
  console.log();
  console.log('1. "Create a vacation album, chronological order"');
  console.log('2. "Create an album for my 2-week trip on La Reunion island, please put beautiful landscape pictures in big format and do some fun patchwork of photos with people"');
  console.log('3. "Create a minimal, elegant wedding album"');
  console.log('4. "Emphasize landscapes, less selfies, focus on food photos"');
  console.log('5. "Organize chronologically within locations"');
  console.log('6. "Create a playful, colorful family yearbook"');
  console.log();
}

function showMenu() {
  console.log();
  console.log(colorize('Commands:', 'bright'));
  console.log('  • Type an instruction and press Enter to parse it');
  console.log('  • Type "examples" to see example instructions');
  console.log('  • Type "clear" to clear the screen');
  console.log('  • Type "exit" or "quit" to exit');
  console.log();
}

async function main() {
  printHeader();
  showMenu();
  showExamples();

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: colorize('📸 Enter instruction > ', 'cyan'),
  });

  rl.prompt();

  rl.on('line', async (input) => {
    const trimmed = input.trim();

    if (!trimmed) {
      rl.prompt();
      return;
    }

    if (trimmed.toLowerCase() === 'exit' || trimmed.toLowerCase() === 'quit') {
      console.log();
      console.log(colorize('👋 Goodbye!', 'green'));
      rl.close();
      process.exit(0);
    }

    if (trimmed.toLowerCase() === 'clear') {
      printHeader();
      showMenu();
      rl.prompt();
      return;
    }

    if (trimmed.toLowerCase() === 'examples') {
      showExamples();
      rl.prompt();
      return;
    }

    await testInstruction(trimmed);
    rl.prompt();
  });

  rl.on('close', () => {
    console.log();
    console.log(colorize('👋 Goodbye!', 'green'));
    process.exit(0);
  });
}

// Run if executed directly
if (require.main === module) {
  main().catch((error) => {
    console.error(colorize('Fatal error:', 'red'), error);
    process.exit(1);
  });
}

