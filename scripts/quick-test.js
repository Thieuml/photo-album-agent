#!/usr/bin/env node

/**
 * Quick Test Script - Simple instruction testing
 * Usage: node scripts/quick-test.js "your instruction here"
 * Or run interactively: node scripts/quick-test.js
 */

// Simple version that works without TypeScript compilation
// This uses the compiled version or can be run after build

const readline = require('readline');

// Check if instruction provided as argument
const instruction = process.argv[2];

if (instruction) {
  // Non-interactive mode
  testInstruction(instruction)
    .then(() => process.exit(0))
    .catch((error) => {
      console.error('Error:', error.message);
      process.exit(1);
    });
} else {
  // Interactive mode
  console.log('\n🤖 Photo Album Agent - Quick Instruction Tester\n');
  console.log('Enter instructions to test (or "exit" to quit)\n');

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
    prompt: '📸 Instruction > ',
  });

  rl.prompt();

  rl.on('line', async (input) => {
    const trimmed = input.trim();

    if (!trimmed || trimmed.toLowerCase() === 'exit' || trimmed.toLowerCase() === 'quit') {
      console.log('\n👋 Goodbye!\n');
      rl.close();
      process.exit(0);
    }

    if (trimmed.toLowerCase() === 'examples') {
      showExamples();
      rl.prompt();
      return;
    }

    await testInstruction(trimmed);
    console.log();
    rl.prompt();
  });
}

async function testInstruction(instruction) {
  try {
    // Try to use compiled version
    const path = require('path');
    const fs = require('fs');
    
    // Check if dist exists
    const distPath = path.join(__dirname, '..', 'dist', 'services', 'nlp', 'instructionParser.js');
    
    if (fs.existsSync(distPath)) {
      // Use compiled version
      const { InstructionParser } = require('../dist/services/nlp/instructionParser');
      const parser = new InstructionParser();
      const preferences = await parser.parseInstructions(instruction);
      displayResults(instruction, preferences);
    } else {
      // Need to build first
      console.log('⚠️  Please build first: npm run build');
      console.log('   Or use: npm run test:cli (uses tsx)\n');
    }
  } catch (error) {
    console.error('❌ Error:', error.message);
    if (error.message.includes('Cannot find module')) {
      console.log('\n💡 Try: npm run build (to compile TypeScript)');
      console.log('   Or: npm run test:cli (uses tsx, no build needed)\n');
    }
  }
}

function displayResults(instruction, preferences) {
  console.log('\n' + '═'.repeat(70));
  console.log('📝 Instruction:');
  console.log(`   "${instruction}"`);
  console.log('\n✅ Parsed Preferences:\n');

  // Context
  if (preferences.context.albumType || preferences.context.location) {
    console.log('📋 Context:');
    if (preferences.context.albumType) {
      console.log(`   Album Type: ${preferences.context.albumType}`);
    }
    if (preferences.context.location) {
      console.log(`   Location: ${preferences.context.location}`);
    }
    if (preferences.context.timePeriod) {
      console.log(`   Time Period: ${preferences.context.timePeriod}`);
    }
    console.log();
  }

  // Aesthetic
  if (preferences.aesthetic.style) {
    console.log('🎨 Aesthetic:');
    console.log(`   Style: ${preferences.aesthetic.style}`);
    if (preferences.aesthetic.mood) {
      console.log(`   Mood: ${preferences.aesthetic.mood}`);
    }
    console.log();
  }

  // Layouts
  const layouts = Object.entries(preferences.layouts).filter(([_, v]) => v);
  if (layouts.length > 0) {
    console.log('📐 Layouts:');
    layouts.forEach(([type, layout]) => {
      console.log(`   ${type}: ${layout}`);
    });
    console.log();
  }

  // Content
  const emphasis = Object.entries(preferences.content.emphasis).filter(
    ([_, level]) => level !== 'medium'
  );
  if (emphasis.length > 0 || preferences.content.requiredTypes.length > 0) {
    console.log('🎯 Content:');
    emphasis.forEach(([type, level]) => {
      console.log(`   ${type}: ${level}`);
    });
    if (preferences.content.requiredTypes.length > 0) {
      console.log(`   Required: ${preferences.content.requiredTypes.join(', ')}`);
    }
    console.log();
  }

  // Organization
  console.log('🗂️  Organization:');
  console.log(`   Method: ${preferences.organization.method}`);
  if (preferences.organization.mixedConfig) {
    console.log(
      `   Mixed: ${preferences.organization.mixedConfig.primary} → ${preferences.organization.mixedConfig.secondary}`
    );
  }
  console.log();

  // Narrative
  if (preferences.narrative.enableStorytelling || preferences.narrative.focus) {
    console.log('📖 Narrative:');
    if (preferences.narrative.enableStorytelling) {
      console.log('   Storytelling: enabled');
    }
    if (preferences.narrative.focus) {
      console.log(`   Focus: ${preferences.narrative.focus}`);
    }
    console.log();
  }

  // Quality
  console.log('⭐ Quality:');
  console.log(`   Threshold: ${preferences.quality.threshold}`);
  console.log(`   Filter Duplicates: ${preferences.quality.filterDuplicates}`);
  console.log();

  console.log('═'.repeat(70));
}

function showExamples() {
  console.log('\n💡 Example Instructions:\n');
  console.log('1. "Create a vacation album, chronological order"');
  console.log('2. "Create an album for my 2-week trip on La Reunion island, please put beautiful landscape pictures in big format"');
  console.log('3. "Create a minimal, elegant wedding album"');
  console.log('4. "Emphasize landscapes, less selfies"');
  console.log('5. "Organize chronologically within locations"\n');
}

