/**
 * Instruction Parser Testing Script
 * Tests the instruction parser with various sample instructions
 */

const { InstructionParser } = require('../dist/services/nlp/instructionParser');

const parser = new InstructionParser();

const testCases = [
  {
    name: 'Simple Vacation',
    instruction: 'Create a vacation album',
    expected: {
      context: { albumType: 'vacation' },
      organization: { method: 'chronological' }
    }
  },
  {
    name: 'La Reunion Example',
    instruction: 'Create an album for my 2-week trip on La Reunion island, please put beautiful landscape pictures in big format and do some fun patchwork of photos with people. Try to include at least one photo with my kids for each of the main place we visited. Do it in chronological order',
    expected: {
      context: { location: 'La Reunion', timePeriod: '2-week' },
      layouts: { landscape: 'large', people: 'patchwork' },
      organization: { method: 'chronological' },
      content: { constraints: { minPerLocation: 1, specificPeople: ['kids'] } }
    }
  },
  {
    name: 'Aesthetic Style',
    instruction: 'Create a minimal, elegant wedding album',
    expected: {
      context: { albumType: 'wedding' },
      aesthetic: { style: 'elegant' }
    }
  },
  {
    name: 'Content Emphasis',
    instruction: 'Emphasize landscapes, less selfies, focus on food photos',
    expected: {
      content: { emphasis: { landscape: 'high', selfie: 'low', food: 'high' } }
    }
  },
  {
    name: 'Mixed Organization',
    instruction: 'Organize chronologically within locations',
    expected: {
      organization: { method: 'mixed', mixedConfig: { primary: 'location', secondary: 'chronological' } }
    }
  }
];

async function runTests() {
  console.log('🧪 Testing Instruction Parser\n');
  console.log('='.repeat(50));
  
  let passed = 0;
  let failed = 0;

  for (const testCase of testCases) {
    console.log(`\nTest: ${testCase.name}`);
    console.log(`Instruction: "${testCase.instruction}"`);
    
    try {
      const result = await parser.parseInstructions(testCase.instruction);
      
      // Check expected fields
      let testPassed = true;
      const issues = [];
      
      for (const [key, expectedValue] of Object.entries(testCase.expected)) {
        const actualValue = result[key];
        
        if (typeof expectedValue === 'object' && !Array.isArray(expectedValue)) {
          // Deep check for objects
          for (const [subKey, subValue] of Object.entries(expectedValue)) {
            if (actualValue?.[subKey] !== subValue) {
              testPassed = false;
              issues.push(`${key}.${subKey}: expected "${subValue}", got "${actualValue?.[subKey]}"`);
            }
          }
        } else {
          if (actualValue !== expectedValue) {
            testPassed = false;
            issues.push(`${key}: expected "${expectedValue}", got "${actualValue}"`);
          }
        }
      }
      
      if (testPassed) {
        console.log('✅ PASSED');
        passed++;
      } else {
        console.log('❌ FAILED');
        console.log('Issues:', issues);
        console.log('Actual result:', JSON.stringify(result, null, 2));
        failed++;
      }
    } catch (error) {
      console.log('❌ ERROR:', error.message);
      failed++;
    }
  }
  
  console.log('\n' + '='.repeat(50));
  console.log(`\nSummary: ${passed} passed, ${failed} failed`);
  
  if (failed === 0) {
    console.log('✅ All tests passed!');
    process.exit(0);
  } else {
    console.log('❌ Some tests failed');
    process.exit(1);
  }
}

// Run tests
runTests().catch(console.error);

