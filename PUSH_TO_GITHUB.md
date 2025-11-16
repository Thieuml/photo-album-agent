# Push to GitHub - Quick Guide

Your repository is ready! Follow these steps to push to GitHub.

## Step 1: Create Repository on GitHub

1. **Go to GitHub**: https://github.com/new

2. **Fill in the form**:
   - **Repository name**: `photo-album-agent`
   - **Description**: `AI-powered agent that automatically generates personalized photo albums`
   - **Visibility**: Choose Public or Private
   - **⚠️ IMPORTANT**: Do NOT check "Add a README file", "Add .gitignore", or "Choose a license"
     - We already have these files!

3. **Click "Create repository"**

## Step 2: Connect and Push

After creating the repository, GitHub will show you commands. Use these:

```bash
cd photo-album-agent

# Replace YOUR_USERNAME with your actual GitHub username
git remote add origin https://github.com/YOUR_USERNAME/photo-album-agent.git

# Ensure you're on main branch
git branch -M main

# Push to GitHub
git push -u origin main
```

## Example

If your GitHub username is `matthieu`, the commands would be:

```bash
git remote add origin https://github.com/matthieu/photo-album-agent.git
git branch -M main
git push -u origin main
```

## Verify

After pushing, visit:
```
https://github.com/YOUR_USERNAME/photo-album-agent
```

You should see all your files there!

## Troubleshooting

### "remote origin already exists"
```bash
git remote remove origin
git remote add origin https://github.com/YOUR_USERNAME/photo-album-agent.git
```

### "Authentication failed"
- Make sure you're logged into GitHub
- You may need to use a Personal Access Token instead of password
- Or set up SSH keys: https://docs.github.com/en/authentication/connecting-to-github-with-ssh

### "Permission denied"
- Check that the repository name matches exactly
- Verify your GitHub username is correct
- Make sure you have write access to the repository

---

**Ready to push!** 🚀

