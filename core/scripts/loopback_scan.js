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
    const target = '169.254.73.152';
    console.log(`Scanning all ports on suspicious target ${target}...`);
    for (let port = 1; port <= 10000; port++) {
        if (port % 1000 === 0) console.log(`Checking up to port ${port}...`);
        if (await checkPort(target, port)) {
            console.log(`[!] FOUND OPEN PORT on ${target}: ${port}`);
        }
    }
    console.log('Scan complete.');
}

main();
