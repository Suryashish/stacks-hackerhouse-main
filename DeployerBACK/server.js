// const express = require("express");
// const cors = require("cors");

// const app = express();

// // Allow all origins (for dev only)
// app.use(cors());


// const PORT = process.env.PORT || 4000;

// // Middleware
// app.use(express.json());
// app.use(express.urlencoded({ extended: true }));

// // Basic route
// app.get('/', (req, res) => {
//     res.json({ 
//         message: 'DeployerBACK API is running!',
//         timestamp: new Date().toISOString()
//     });
// });

// app.post('/insert', (req, res) => {
//  // run a  command and place the code received in the request in the contracts folder inside the test1.clar file
//     const { code } = req.body;

//     const fs = require('fs');
//     const path = require('path');
//     const contractPath = path.join(__dirname, 'testdem', 'contracts', 'test1.clar');
//     fs.writeFile(contractPath, code, (err) => {
//         if (err) {
//             console.error('Error writing contract file:', err);
//             return res.status(500).json({ error: 'Failed to write contract file' });
//         }
//         res.json({ message: 'Contract code written successfully' });
//     });
// });

// // i need to run clarinet check inside the testdem folder and return the result
// app.get('/run-check', (req, res) => {
//     const { exec } = require('child_process');

//     exec('cd /app/testdem && clarinet check', (error, stdout, stderr) => {
//         if (error) {
//             console.error(`Error running clarinet check: ${error.message}`);
//             return res.status(500).json({ error: error.message });
//         }
//         if (stderr) {
//             console.error(`Error output: ${stderr}`);
//             return res.status(500).json({ error: stderr });
//         }
        
//         // Parse and structure the output
//         const structuredOutput = parseClarinetOutput(stdout);
//         res.json(structuredOutput);
//     });
// });

// function parseClarinetOutput(output) {
//     const lines = output.split('\n');
//     const result = {
//         warnings: [],
//         errors: [],
//         summary: {
//             warningsCount: 0,
//             errorsCount: 0,
//             contractsChecked: 0,
//             status: 'unknown'
//         },
//         hints: [],
//         rawOutput: output
//     };

//     let currentWarning = null;
//     let inHintsSection = false;

//     for (let i = 0; i < lines.length; i++) {
//         const line = lines[i].trim();

//         // Parse warnings
//         if (line.startsWith('warning:')) {
//             currentWarning = {
//                 type: 'warning',
//                 message: line.replace('warning: ', ''),
//                 location: null,
//                 code: null,
//                 note: null
//             };
//         } else if (line.startsWith('-->') && currentWarning) {
//             currentWarning.location = line.replace('--> ', '');
//         } else if (line.startsWith('note::') && currentWarning) {
//             currentWarning.note = line.replace('note:: ', '');
//         } else if (currentWarning && line.includes('^') && lines[i-1]) {
//             currentWarning.code = lines[i-1].trim();
//             result.warnings.push(currentWarning);
//             currentWarning = null;
//         }

//         // Parse errors (similar pattern)
//         if (line.startsWith('error:')) {
//             const error = {
//                 type: 'error',
//                 message: line.replace('error: ', ''),
//                 location: null,
//                 code: null
//             };
//             result.errors.push(error);
//         }

//         // Parse summary
//         if (line.includes('warning detected') || line.includes('warnings detected')) {
//             const match = line.match(/(\d+)\s+warnings?\s+detected/);
//             if (match) result.summary.warningsCount = parseInt(match[1]);
//         }

//         if (line.includes('error detected') || line.includes('errors detected')) {
//             const match = line.match(/(\d+)\s+errors?\s+detected/);
//             if (match) result.summary.errorsCount = parseInt(match[1]);
//         }

//         if (line.includes('contract checked') || line.includes('contracts checked')) {
//             const match = line.match(/(\d+)\s+contracts?\s+checked/);
//             if (match) result.summary.contractsChecked = parseInt(match[1]);
//         }

//         // Determine status
//         if (line.includes('✔')) {
//             result.summary.status = 'success';
//         } else if (line.includes('✗') || result.summary.errorsCount > 0) {
//             result.summary.status = 'error';
//         } else if (result.summary.warningsCount > 0) {
//             result.summary.status = 'warning';
//         }

//         // Parse hints section
//         if (line.includes('Hint: what\'s next?') || line.includes('----------------------------')) {
//             inHintsSection = !inHintsSection;
//         } else if (inHintsSection && line.length > 0 && !line.includes('----------------------------')) {
//             result.hints.push(line);
//         }
//     }

//     return result;
// }

// // run this command clarinet console and we will test the functions 
// // app.post('/run-main', (req, res) => {
// //     const { exec } = require('child_process');
// //     exec('cd app/testdem && clarinet console', (error, stdout, stderr) => {
// //         if (error) {
// //             console.error(`Error running clarinet console: ${error.message}`);
// //             return res.status(500).json({ error: error.message });
// //         }
// //         if (stderr) {
// //             console.error(`Error output: ${stderr}`);
// //             return res.status(500).json({ error: stderr });
// //         }
// //         res.json({ output: stdout });
// //     });
// // });

// // app.post('/run-main', (req, res) => {
// //     const { spawn } = require('child_process');
// //     const { contractInit, functionName, parameters } = req.body;
    
// //     // Construct the command: (contract-call? .counter get-count tx-sender)
// //     const command = `(contract-call? ${contractInit} ${functionName} ${parameters || 'tx-sender'})`;
    
// //     const clarinet = spawn('clarinet', ['console'], {
// //         cwd: 'app/testdem',
// //         stdio: ['pipe', 'pipe', 'pipe']
// //     });
    
// //     let output = '';
// //     let errorOutput = '';
    
// //     clarinet.stdout.on('data', (data) => {
// //         output += data.toString();
// //     });
    
// //     clarinet.stderr.on('data', (data) => {
// //         errorOutput += data.toString();
// //     });
    
// //     clarinet.on('close', (code) => {
// //         if (code !== 0) {
// //             return res.status(500).json({ error: errorOutput || 'Process failed' });
// //         }
// //         res.json({ output: output.trim() });
// //     });
    
// //     // Send the command to the console
// //     clarinet.stdin.write(command + '\n');
// //     clarinet.stdin.write('exit\n'); // Exit the console after running the command
// //     clarinet.stdin.end();
// // });

// const { exec } = require('child_process');

// app.post('/run-main', (req, res) => {
//     const { contractInit, functionName, parameters } = req.body;

//     // Construct the command
//     const command = `(contract-call? ${contractInit} ${functionName} ${parameters || 'tx-sender'})`;

//     // echo the command into clarinet console
//     const fullCommand = `echo "${command}" | clarinet console`;

//     exec(fullCommand, { cwd: 'app/testdem' }, (error, stdout, stderr) => {
//         if (error) {
//             return res.status(500).json({ error: stderr || error.message });
//         }
//         res.json({ output: stdout.trim() });
//     });
// });



// // Health check route


// app.get('/health', (req, res) => {
//     res.status(200).json({ status: 'OK' });
// });

// // Start server
// app.listen(PORT, '0.0.0.0', () => {
//     console.log(`Server is running on port ${PORT}`);
//     console.log(`Access at http://localhost:${PORT}`);
// });









const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require('uuid'); // npm install uuid
const fs = require('fs');
const path = require('path');
const { exec } = require('child_process');

const app = express();

// Allow all origins (for dev only)
app.use(cors());

const PORT = process.env.PORT || 4000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Create base directories
const ensureDirectories = () => {
    const baseDir = path.join(__dirname, 'instances');
    if (!fs.existsSync(baseDir)) {
        fs.mkdirSync(baseDir, { recursive: true });
    }
};

// Initialize session/instance
app.post('/init-session', (req, res) => {
    const sessionId = uuidv4();
    const sessionDir = path.join(__dirname, 'instances', sessionId);
    
    try {
        // Create session directory structure
        fs.mkdirSync(sessionDir, { recursive: true });
        fs.mkdirSync(path.join(sessionDir, 'contracts'), { recursive: true });
        
        // Create Clarinet.toml
        const clarinetToml = `[project]
name = "session-${sessionId}"
description = "Session-specific clarinet project"
cache_dir = "./.clarinet"
requirements = []

[contracts.test1]
path = "contracts/test1.clar"

[repl]
costs_version = 2
`;
        fs.writeFileSync(path.join(sessionDir, 'Clarinet.toml'), clarinetToml);
        
        res.json({ sessionId, message: 'Session initialized successfully' });
    } catch (error) {
        console.error('Error creating session:', error);
        res.status(500).json({ error: 'Failed to create session' });
    }
});

// Basic route
app.get('/', (req, res) => {
    res.json({ 
        message: 'DeployerBACK API is running!',
        timestamp: new Date().toISOString()
    });
});

app.post('/insert', (req, res) => {
    const { code, sessionId } = req.body;
    
    if (!sessionId) {
        return res.status(400).json({ error: 'Session ID required' });
    }
    
    const sessionDir = path.join(__dirname, 'instances', sessionId);
    const contractPath = path.join(sessionDir, 'contracts', 'test1.clar');
    
    // Verify session exists
    if (!fs.existsSync(sessionDir)) {
        return res.status(404).json({ error: 'Session not found' });
    }
    
    fs.writeFile(contractPath, code, (err) => {
        if (err) {
            console.error('Error writing contract file:', err);
            return res.status(500).json({ error: 'Failed to write contract file' });
        }
        res.json({ message: 'Contract code written successfully', sessionId });
    });
});

// Run clarinet check for specific session
app.post('/run-check', (req, res) => {
    const { sessionId } = req.body;
    
    if (!sessionId) {
        return res.status(400).json({ error: 'Session ID required' });
    }
    
    const sessionDir = path.join(__dirname, 'instances', sessionId);
    
    if (!fs.existsSync(sessionDir)) {
        return res.status(404).json({ error: 'Session not found' });
    }
    
    exec('clarinet check', { cwd: sessionDir, timeout: 30000 }, (error, stdout, stderr) => {
        if (error) {
            console.error(`Error running clarinet check: ${error.message}`);
            return res.status(500).json({ error: error.message, sessionId });
        }
        if (stderr) {
            console.error(`Error output: ${stderr}`);
            return res.status(500).json({ error: stderr, sessionId });
        }
        
        // Parse and structure the output
        const structuredOutput = parseClarinetOutput(stdout);
        structuredOutput.sessionId = sessionId;
        res.json(structuredOutput);
    });
});

function parseClarinetOutput(output) {
    const lines = output.split('\n');
    const result = {
        warnings: [],
        errors: [],
        summary: {
            warningsCount: 0,
            errorsCount: 0,
            contractsChecked: 0,
            status: 'unknown'
        },
        hints: [],
        rawOutput: output
    };

    let currentWarning = null;
    let inHintsSection = false;

    for (let i = 0; i < lines.length; i++) {
        const line = lines[i].trim();

        // Parse warnings
        if (line.startsWith('warning:')) {
            currentWarning = {
                type: 'warning',
                message: line.replace('warning: ', ''),
                location: null,
                code: null,
                note: null
            };
        } else if (line.startsWith('-->') && currentWarning) {
            currentWarning.location = line.replace('--> ', '');
        } else if (line.startsWith('note::') && currentWarning) {
            currentWarning.note = line.replace('note:: ', '');
        } else if (currentWarning && line.includes('^') && lines[i-1]) {
            currentWarning.code = lines[i-1].trim();
            result.warnings.push(currentWarning);
            currentWarning = null;
        }

        // Parse errors (similar pattern)
        if (line.startsWith('error:')) {
            const error = {
                type: 'error',
                message: line.replace('error: ', ''),
                location: null,
                code: null
            };
            result.errors.push(error);
        }

        // Parse summary
        if (line.includes('warning detected') || line.includes('warnings detected')) {
            const match = line.match(/(\d+)\s+warnings?\s+detected/);
            if (match) result.summary.warningsCount = parseInt(match[1]);
        }

        if (line.includes('error detected') || line.includes('errors detected')) {
            const match = line.match(/(\d+)\s+errors?\s+detected/);
            if (match) result.summary.errorsCount = parseInt(match[1]);
        }

        if (line.includes('contract checked') || line.includes('contracts checked')) {
            const match = line.match(/(\d+)\s+contracts?\s+checked/);
            if (match) result.summary.contractsChecked = parseInt(match[1]);
        }

        // Determine status
        if (line.includes('✔')) {
            result.summary.status = 'success';
        } else if (line.includes('✗') || result.summary.errorsCount > 0) {
            result.summary.status = 'error';
        } else if (result.summary.warningsCount > 0) {
            result.summary.status = 'warning';
        }

        // Parse hints section
        if (line.includes('Hint: what\'s next?') || line.includes('----------------------------')) {
            inHintsSection = !inHintsSection;
        } else if (inHintsSection && line.length > 0 && !line.includes('----------------------------')) {
            result.hints.push(line);
        }
    }

    return result;
}

app.post('/run-main', (req, res) => {
    const { contractInit, functionName, parameters, sessionId } = req.body;
    
    if (!sessionId) {
        return res.status(400).json({ error: 'Session ID required' });
    }
    
    const sessionDir = path.join(__dirname, 'instances', sessionId);
    
    if (!fs.existsSync(sessionDir)) {
        return res.status(404).json({ error: 'Session not found' });
    }

    // Construct the command
    const command = `(contract-call? ${contractInit} ${functionName} ${parameters || 'tx-sender'})`;

    // Create a temporary script file for this session
    const scriptPath = path.join(sessionDir, `script_${Date.now()}.txt`);
    fs.writeFileSync(scriptPath, command + '\nexit\n');

    // Run clarinet console with the script
    const fullCommand = process.platform === 'win32' 
        ? `type "${scriptPath}" | clarinet console`
        : `cat "${scriptPath}" | clarinet console`;

    exec(fullCommand, { cwd: sessionDir, timeout: 30000 }, (error, stdout, stderr) => {
        // Clean up temporary file
        try {
            fs.unlinkSync(scriptPath);
        } catch (e) {
            console.warn('Could not delete temp file:', e.message);
        }
        
        if (error) {
            console.error(`Error running clarinet console: ${error.message}`);
            return res.status(500).json({ 
                error: 'Failed to run clarinet console',
                details: error.message,
                sessionId
            });
        }
        
        res.json({ 
            output: stdout.trim(),
            command: command,
            sessionId,
            stderr: stderr
        });
    });
});

// Clean up session
app.delete('/cleanup-session/:sessionId', (req, res) => {
    const { sessionId } = req.params;
    const sessionDir = path.join(__dirname, 'instances', sessionId);
    
    try {
        if (fs.existsSync(sessionDir)) {
            fs.rmSync(sessionDir, { recursive: true, force: true });
        }
        res.json({ message: 'Session cleaned up successfully', sessionId });
    } catch (error) {
        console.error('Error cleaning up session:', error);
        res.status(500).json({ error: 'Failed to cleanup session' });
    }
});

// Health check route
app.get('/health', (req, res) => {
    res.status(200).json({ status: 'OK' });
});

// Initialize directories on startup
ensureDirectories();

// Start server
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server is running on port ${PORT}`);
    console.log(`Access at http://localhost:${PORT}`);
});