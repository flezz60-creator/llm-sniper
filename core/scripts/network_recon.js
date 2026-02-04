const net = require('net');

async function checkPort(host, port) {
    return new Promise((resolve) => {
        const socket = new net.Socket();
        socket.setTimeout(500);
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
    console.log(`Scanning 192.168.188.0/24 for any open ports...`);
    const ports = [22, 80, 443, 18789];
    for (let i = 1; i < 255; i++) {
        const host = subnet + i;
        if (i === 20) continue;
        const promises = ports.map(p => checkPort(host, p).then(res => res ? p : null));
        const results = await Promise.all(promises);
        const openPorts = results.filter(p => p !== null);
        if (openPorts.length > 0) {
            console.log(`[!] Host ${host} found with ports: ${openPorts.join(', ')}`);
        }
    }
    console.log('Scan complete.');
}

main();
