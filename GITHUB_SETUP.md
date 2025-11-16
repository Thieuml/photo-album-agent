# GitHub Repository Setup Guide

This guide will help you set up your Photo Album Agent project on GitHub.

## Prerequisites

- Git installed on your system
- GitHub account
- GitHub CLI (`gh`) installed (optional, but recommended)

## Step 1: Initialize Git Repository (if not already done)

```bash
cd photo-album-agent
git init
```

## Step 2: Create Initial Commit

```bash
# Add all files
git add .

# Create initial commit
git commit -m "Initial commit: Photo Album Agent - Phase 1 implementation

- Multi-agent architecture design
- Instruction parser (rule-based)
- Layout generator
- Photo upload and metadata extraction
- Album API endpoints
- Web viewer interface
- Phase 1 testing suite"
```

## Step 3: Create GitHub Repository

### Option A: Using GitHub CLI (Recommended)

```bash
# Create repository on GitHub
gh repo create photo-album-agent \
  --public \
  --description "AI-powered agent that automatically generates personalized photo albums" \
  --source=. \
  --remote=origin \
  --push
```

### Option B: Using GitHub Web Interface

1. Go to https://github.com/new
2. Repository name: `photo-album-agent`
3. Description: "AI-powered agent that automatically generates personalized photo albums"
4. Choose Public or Private
5. **Don't** initialize with README, .gitignore, or license (we already have these)
6. Click "Create repository"

Then connect your local repository:

```bash
git remote add origin https://github.com/YOUR_USERNAME/photo-album-agent.git
git branch -M main
git push -u origin main
```

## Step 4: Verify Setup

```bash
# Check remote
git remote -v

# Check status
git status

# View commits
git log --oneline
```

## Step 5: Set Up Branch Protection (Optional)

For main branch protection:

1. Go to repository Settings → Branches
2. Add rule for `main` branch
3. Require pull request reviews before merging
4. Require status checks to pass

## Step 6: Add Collaborators (Optional)

1. Go to repository Settings → Collaborators
2. Add people by username or email
3. Choose permission level (Read, Write, or Admin)

## Repository Structure

Your repository includes:

```
photo-album-agent/
├── .github/              # GitHub workflows and templates
├── backend/              # Python ML/CV services
├── src/                  # TypeScript API server
├── public/               # Web viewer interface
├── scripts/              # Test scripts
├── test-photos/          # Test photos (gitignored)
├── Meta/                 # Documentation (PRD, Architecture, etc.)
├── README.md             # Main README
├── package.json          # Node.js dependencies
└── requirements.txt      # Python dependencies
```

## Next Steps After Setup

1. **Add License**: Consider adding a LICENSE file (MIT, Apache 2.0, etc.)
2. **Set Up CI/CD**: GitHub Actions workflow is already included
3. **Add Badges**: Add status badges to README
4. **Documentation**: Ensure all docs are up to date
5. **Issues & Projects**: Set up project boards for tracking

## Useful Git Commands

```bash
# Check status
git status

# Add files
git add .

# Commit changes
git commit -m "Your commit message"

# Push to GitHub
git push origin main

# Create new branch
git checkout -b feature/your-feature-name

# Pull latest changes
git pull origin main
```

## Troubleshooting

### If you get "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/photo-album-agent.git
```

### If you need to update .gitignore
```bash
# Edit .gitignore, then:
git rm -r --cached .
git add .
git commit -m "Update .gitignore"
```

### If you want to start fresh
```bash
# Remove existing git history
rm -rf .git
git init
git add .
git commit -m "Initial commit"
```

---

**Ready to push to GitHub!** 🚀

