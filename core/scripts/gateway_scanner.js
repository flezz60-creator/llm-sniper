const net = require('net');

async function checkPort(host, port) {
    return new Promise((resolve) => {
        const socket = new net.Socket();
        socket.setTimeout(200);
        socket.on('connect', () => {
            socket.destroy();
            resolve(true);
        });
        socket.on('timeout', () => {
            socket.destroy();
            resolve(false);
        });
        socket.on('error', () => {
            socket.destroy();
            resolve(false);
        });
        socket.connect(port, host);
    });
}

async function main() {
    const subnet = '192.168.188.';
    const port = 18789;
    console.log(`Scanning for OpenClaw Gateway on port ${port}...`);
    for (let i = 1; i < 255; i++) {
        const host = subnet + i;
        if (i === 20) continue;
        if (await checkPort(host, port)) {
            console.log(`[+] Found another OpenClaw at ${host}`);
        }
    }
    console.log('Scan complete.');
}

main();
