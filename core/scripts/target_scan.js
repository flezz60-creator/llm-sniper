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
    const target = '192.168.188.13';
    console.log(`Aggressive scan on ${target}...`);
    const results = [];
    for (let port = 1; port <= 10000; port++) {
        results.push(checkPort(target, port).then(open => {
            if (open) console.log(`[!] ${target}:${port} is OPEN`);
        }));
        if (port % 100 === 0) await Promise.all(results); // Batch to avoid EMFILE
    }
    await Promise.all(results);
    console.log('Scan complete.');
}

main();
