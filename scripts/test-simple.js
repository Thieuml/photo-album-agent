/**
 * Simple test script to verify parser works
 * Usage: node scripts/test-simple.js "your instruction"
 */

const instruction = process.argv[2] || 'Create a vacation album, chronological order';

async function test() {
  try {
    // Try to use compiled version
    const { InstructionParser } = require('../dist/services/nlp/instructionParser');
    const parser = new InstructionParser();
    
    console.log('Testing instruction:', instruction);
    console.log('Parsing...\n');
    
    const result = await parser.parseInstructions(instruction);
    
    console.log('✅ Success! Parsed preferences:\n');
    console.log(JSON.stringify(result, null, 2));
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('\n💡 Try: npm run build (to compile TypeScript)');
    console.error('   Or: npm run test:cli (for interactive mode)');
    process.exit(1);
  }
}

test();

