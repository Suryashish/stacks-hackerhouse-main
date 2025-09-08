# Docker Runner

A Node.js application that creates and manages Ubuntu Jammy Docker containers with Node.js 18+ support.

## Features

- Ubuntu 22.04 (Jammy) base image
- Node.js 18+ and npm pre-installed
- Essential development tools and packages
- Command execution interface
- Container management utilities

## Setup

1. Install dependencies:
```bash
npm install
```

2. Build the Docker image:
```bash
npm run build
# or
node docker-runner.js build
```

3. Start the container:
```bash
node docker-runner.js start
```

## Usage

### Command Line Interface

```bash
# Build the Docker image
node docker-runner.js build

# Create and start container
node docker-runner.js start

# Execute commands in the container
node docker-runner.js exec "ls -la"
node docker-runner.js exec "node --version"
node docker-runner.js exec "npm --version"

# Check container status
node docker-runner.js status

# Clean up (stop and remove container)
node docker-runner.js cleanup
```

### Programmatic Usage

```javascript
const DockerRunner = require('./docker-runner');

async function example() {
    const runner = new DockerRunner();
    
    // Build image
    await runner.buildImage();
    
    // Start container
    await runner.createContainer();
    
    // Execute command
    const result = await runner.executeCommand('node --version');
    console.log('Output:', result.stdout);
    
    // Cleanup
    await runner.cleanup();
}
```

## Docker Image Contents

- Ubuntu 22.04 (Jammy Jellyfish)
- Node.js 18+
- npm (latest)
- Essential build tools
- Git, Vim, Nano
- Development utilities

## API Reference

### DockerRunner Class

#### Methods

- `buildImage()` - Build the Docker image
- `createContainer()` - Create and start the container
- `executeCommand(command, workDir)` - Execute a command in the container
- `getContainerStatus()` - Get current container status
- `cleanup()` - Stop and remove the container

#### Command Execution Response

```javascript
{
    exitCode: 0,           // Command exit code
    stdout: "output...",   // Standard output
    stderr: "errors...",   // Standard error
    success: true          // Boolean indicating success
}
```

## Requirements

- Docker installed and running
- Node.js (for running the runner script)
- npm or yarn

## Troubleshooting

1. **Docker not found**: Ensure Docker is installed and running
2. **Permission denied**: Make sure your user has Docker permissions
3. **Container already exists**: Use `cleanup` command to remove existing container
4. **Build fails**: Check Dockerfile syntax and network connectivity

## Scripts

- `npm run build` - Build Docker image
- `npm run start` - Start the Docker runner
- `npm run exec` - Execute bash in running container
