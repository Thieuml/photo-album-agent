# Testing Scripts

Collection of scripts for testing the Photo Album Agent.

## Interactive CLI Tester (Recommended) ⭐

**Best for**: Quick, intuitive testing of instructions

```bash
npm run test:cli
```

Features:
- Interactive agent-like interface
- Colorized output
- Real-time parsing
- Built-in examples
- Clean, readable format

## Quick Test Script

**Best for**: Single instruction testing or simple interactive mode

```bash
# Test single instruction
npm run test:quick "Create a vacation album"

# Interactive mode
npm run test:quick
```

## Comprehensive Phase 1 Tests

**Best for**: Full validation of Phase 1 functionality

```bash
npm run test:phase1
```

Tests:
- Health checks
- Album creation
- Instruction parsing
- Photo upload
- Status tracking

## API Endpoint Tests

**Best for**: Testing API endpoints with curl

```bash
npm run test:api
```

Requires:
- API server running (`npm run dev`)
- Optional: Python service running

## Instruction Parser Tests

**Best for**: Programmatic parser validation

```bash
npm run test:parser
```

Tests parser with predefined test cases.

---

## Usage Tips

1. **Start with Interactive CLI**: `npm run test:cli` for fastest iteration
2. **Use Examples**: Type `examples` in the CLI to see sample instructions
3. **Test Edge Cases**: Try ambiguous or complex instructions
4. **Compare Results**: Test same instruction multiple times to verify consistency

---

## Script Files

- `test-agent-cli.ts` - Interactive CLI (TypeScript, uses tsx)
- `quick-test.js` - Simple quick test (JavaScript, no build needed)
- `test-phase1.sh` - Comprehensive bash tests
- `test-api.sh` - API endpoint tests
- `test-instruction-parser.js` - Parser validation

