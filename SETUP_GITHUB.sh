#!/bin/bash

# GitHub Repository Setup Script
# This script helps you set up your GitHub repository

echo "🚀 GitHub Repository Setup"
echo "=========================="
echo ""

# Check if git is initialized
if [ ! -d ".git" ]; then
    echo "❌ Git repository not initialized"
    echo "Run: git init"
    exit 1
fi

# Check if we have commits
if ! git rev-parse --verify HEAD > /dev/null 2>&1; then
    echo "❌ No commits found"
    echo "Make an initial commit first"
    exit 1
fi

echo "✅ Git repository initialized"
echo "✅ Initial commit created"
echo ""

# Get GitHub username
read -p "Enter your GitHub username: " GITHUB_USERNAME

if [ -z "$GITHUB_USERNAME" ]; then
    echo "❌ GitHub username is required"
    exit 1
fi

REPO_NAME="photo-album-agent"
REPO_URL="https://github.com/${GITHUB_USERNAME}/${REPO_NAME}.git"

echo ""
echo "Repository will be created at:"
echo "  ${REPO_URL}"
echo ""

read -p "Create repository on GitHub? (y/n): " CREATE_REPO

if [ "$CREATE_REPO" != "y" ]; then
    echo ""
    echo "📝 Manual Setup Instructions:"
    echo "1. Go to https://github.com/new"
    echo "2. Repository name: ${REPO_NAME}"
    echo "3. Description: AI-powered agent that automatically generates personalized photo albums"
    echo "4. Choose Public or Private"
    echo "5. DO NOT initialize with README, .gitignore, or license"
    echo "6. Click 'Create repository'"
    echo ""
    echo "Then run these commands:"
    echo "  git remote add origin ${REPO_URL}"
    echo "  git branch -M main"
    echo "  git push -u origin main"
    exit 0
fi

# Check if GitHub CLI is installed
if command -v gh &> /dev/null; then
    echo ""
    echo "Using GitHub CLI..."
    
    # Check if logged in
    if ! gh auth status &> /dev/null; then
        echo "Please login to GitHub CLI first:"
        echo "  gh auth login"
        exit 1
    fi
    
    # Create repository
    gh repo create ${REPO_NAME} \
        --public \
        --description "AI-powered agent that automatically generates personalized photo albums" \
        --source=. \
        --remote=origin \
        --push
    
    echo ""
    echo "✅ Repository created and pushed to GitHub!"
    echo "   ${REPO_URL}"
else
    echo ""
    echo "GitHub CLI not installed. Using manual method..."
    echo ""
    echo "📝 Please follow these steps:"
    echo ""
    echo "1. Go to: https://github.com/new"
    echo "2. Repository name: ${REPO_NAME}"
    echo "3. Description: AI-powered agent that automatically generates personalized photo albums"
    echo "4. Choose Public or Private"
    echo "5. DO NOT initialize with README, .gitignore, or license"
    echo "6. Click 'Create repository'"
    echo ""
    echo "Then run these commands:"
    echo "  git remote add origin ${REPO_URL}"
    echo "  git branch -M main"
    echo "  git push -u origin main"
    echo ""
    echo "Or install GitHub CLI for easier setup:"
    echo "  brew install gh  # macOS"
    echo "  gh auth login"
fi

