# Contributing to Photo Album Agent

Thank you for your interest in contributing! This document provides guidelines and information for contributors.

## Development Setup

1. Fork and clone the repository
2. Install dependencies (see [QUICKSTART.md](./QUICKSTART.md))
3. Create a feature branch: `git checkout -b feature/your-feature-name`
4. Make your changes
5. Test your changes
6. Submit a pull request

## Code Style

### TypeScript/JavaScript
- Use TypeScript for all new code
- Follow the existing code style
- Run `npm run lint` before committing
- Use meaningful variable and function names

### Python
- Follow PEP 8 style guide
- Use type hints where possible
- Document functions with docstrings
- Keep functions focused and small

## Project Structure

```
photo-album-agent/
├── backend/          # Python ML/CV services
├── src/              # TypeScript API server
├── Meta/             # Documentation and PRD
└── tests/            # Test files (to be added)
```

## Areas for Contribution

### High Priority
- [ ] Database integration (PostgreSQL)
- [ ] PDF generation for album export
- [ ] Web view generation (HTML/CSS)
- [ ] Frontend UI (React/Next.js)
- [ ] Enhanced NLP with ML models
- [ ] Improved photo analysis with deep learning
- [ ] Unit and integration tests
- [ ] Error handling improvements

### Medium Priority
- [ ] Cloud storage integration (S3)
- [ ] Authentication and user management
- [ ] Performance optimization
- [ ] Caching strategies
- [ ] API documentation (Swagger/OpenAPI)
- [ ] CI/CD pipeline

### Nice to Have
- [ ] Multi-language support enhancement
- [ ] Advanced layout algorithms
- [ ] Photo enhancement features
- [ ] Social sharing capabilities
- [ ] Mobile app

## Testing

When adding new features:
1. Add unit tests for core logic
2. Test API endpoints manually or with integration tests
3. Test with various photo types and sizes
4. Test error cases and edge cases

## Pull Request Process

1. Update README.md if needed
2. Add comments/documentation for complex logic
3. Ensure all tests pass
4. Update CHANGELOG.md (when created)
5. Request review from maintainers

## Questions?

Feel free to open an issue for questions or discussions about features.

