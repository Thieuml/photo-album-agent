# Interactive CLI Guide
## Agent-like Instruction Tester

The fastest and most intuitive way to test instructions!

---

## Quick Start

```bash
npm run test:cli
```

That's it! The interactive interface will open.

---

## Features

### 🎨 Beautiful Output
- Colorized, formatted display
- Easy to read parsed preferences
- Clear visual hierarchy

### 🔄 Interactive Mode
- Type instructions and see results instantly
- Test multiple instructions in one session
- No need to restart

### 💡 Built-in Help
- Type `examples` to see sample instructions
- Type `clear` to clear the screen
- Type `exit` or `quit` to exit

### ⚡ Fast Iteration
- See results immediately
- Perfect for rapid testing
- Great for exploring edge cases

---

## Usage Examples

### Basic Usage

```bash
$ npm run test:cli

🤖 Photo Album Agent - Instruction Tester
═══════════════════════════════════════════════════════════════════

📸 Instruction > Create a vacation album
```

**Output**:
```
✅ Parsed Successfully
⏱️  Parsed in 2ms

📋 Context:
   Album Type: vacation

🗂️  Organization:
   Method: chronological
   Order: ascending
...
```

### Testing Complex Instructions

```bash
📸 Instruction > Create an album for my 2-week trip on La Reunion island, please put beautiful landscape pictures in big format and do some fun patchwork of photos with people
```

**Output**: Shows all parsed preferences including:
- Context (location, time period)
- Layout preferences (landscape: large, people: patchwork)
- Organization method
- Content constraints

### Getting Examples

```bash
📸 Instruction > examples

💡 Example Instructions:

1. "Create a vacation album, chronological order"
2. "Create an album for my 2-week trip on La Reunion island..."
3. "Create a minimal, elegant wedding album"
...
```

### Testing Aesthetic Styles

```bash
📸 Instruction > Create a minimal, elegant wedding album
```

**Output**:
```
📋 Context:
   Album Type: wedding

🎨 Aesthetic Style:
   Style: elegant
...
```

### Testing Content Emphasis

```bash
📸 Instruction > Emphasize landscapes, less selfies, focus on food photos
```

**Output**:
```
🎯 Content Emphasis:
   landscape: high
   selfie: low
   food: high
...
```

---

## What Gets Displayed

The CLI shows all parsed preferences:

1. **📋 Context**: Album type, location, time period, theme
2. **🎨 Aesthetic**: Style, mood, color palette
3. **📐 Layouts**: Layout preferences for each content type
4. **🎯 Content**: Emphasis levels, required types, constraints
5. **🗂️ Organization**: Method, order, chapters
6. **📖 Narrative**: Storytelling preferences
7. **⭐ Quality**: Threshold, duplicate handling, best-shot selection

---

## Tips for Testing

### 1. Start Simple
Test basic instructions first to understand the parser:
```
Create a vacation album
```

### 2. Add Complexity Gradually
Build up to complex instructions:
```
Create a vacation album
→ Create a vacation album, chronological order
→ Create a vacation album with landscapes in large format, chronological order
→ Create a vacation album for my 2-week trip, landscapes in large format, chronological order
```

### 3. Test Edge Cases
Try ambiguous or conflicting instructions:
```
Make a nice album
Create a minimal but colorful album
```

### 4. Use Examples
Type `examples` to see what's possible, then modify them.

### 5. Compare Results
Test similar instructions to see how parsing differs:
```
Create a vacation album
Create a roadtrip album
Create a weekend getaway album
```

---

## Keyboard Shortcuts

- **Enter**: Submit instruction
- **Ctrl+C**: Exit
- **Ctrl+L**: Clear screen (or type `clear`)

---

## Troubleshooting

### "Cannot find module" Error
**Solution**: Build the TypeScript code first:
```bash
npm run build
npm run test:cli
```

### No Output or Errors
**Solution**: Make sure dependencies are installed:
```bash
npm install
```

### TypeScript Errors
**Solution**: The CLI uses `tsx` which handles TypeScript. If issues persist:
```bash
npm run build
npm run test:quick  # Uses JavaScript version
```

---

## Alternative: Quick Test Script

If the TypeScript CLI doesn't work, use the JavaScript version:

```bash
# Single instruction
npm run test:quick "Create a vacation album"

# Interactive mode
npm run test:quick
```

---

## Next Steps

After testing instructions:

1. **Document Findings**: Note what works well and what doesn't
2. **Identify Gaps**: See what Phase 1 can't handle (will be Phase 2)
3. **Test Edge Cases**: Try ambiguous or complex instructions
4. **Plan Phase 2**: Use results to inform agent implementation

---

**Enjoy testing! 🚀**

