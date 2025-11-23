# Backlog Project Instructions

## Project Overview

This is a Miyabi-powered backlog management project for tracking tasks, issues, and development work.

## Environment Configuration

Environment variables are configured in `.env`:
- `ANTHROPIC_API_KEY`: Claude API key for AI agent execution
- `GITHUB_TOKEN`: GitHub Personal Access Token for repository operations

## Available Commands

### Miyabi Commands
- `npx miyabi status` - Check project status
- `npx miyabi agent` - Agent execution and management
- `npx miyabi auto` - Full autonomous mode (Water Spider Agent)
- `npx miyabi todos` - Auto-detect TODO comments and create Issues

## Development Guidelines

- Use `npx miyabi` commands for project operations
- Leverage autonomous agents for repetitive tasks
- Keep `.env` file secure and never commit it
