const net = require('net');

async function checkPort(host, port) {
    return new Promise((resolve) => {
        const socket = new net.Socket();
        socket.setTimeout(100);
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
    const port = 80;
    console.log(`Aggressive scan on port ${port}...`);
    const results = [];
    for (let i = 1; i < 255; i++) {
        const host = subnet + i;
        if (i === 20) continue;
        results.push(checkPort(host, port).then(open => {
            if (open) console.log(`[+] SSH found on ${host}`);
        }));
    }
    await Promise.all(results);
    console.log('Scan complete.');
}

main();
