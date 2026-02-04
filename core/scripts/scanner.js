const net = require('net');

async function scan(host, port) {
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
    const ports = [22, 80, 443, 3000, 8080, 18789];
    console.log(`Scanning ${subnet}0/24...`);
    for (let i = 1; i < 255; i++) {
        const host = subnet + i;
        const promises = ports.map(async (port) => {
            if (await scan(host, port)) {
                console.log(`[+] Found host: ${host} on port ${port}`);
            }
        });
        await Promise.all(promises);
    }
    console.log('Scan complete.');
}

main();
