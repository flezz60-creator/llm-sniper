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
    const subnet = '192.168.178.';
    const ports = [22, 80, 443, 3000, 8080, 18789];
    console.log(`Radar-Scan im Subnetz ${subnet}0/24 gestartet...`);
    
    const BATCH_SIZE = 20;
    for (let i = 1; i < 255; i += BATCH_SIZE) {
        const promises = [];
        for (let j = i; j < i + BATCH_SIZE && j < 255; j++) {
            const host = subnet + j;
            promises.push(...ports.map(port => checkPort(host, port).then(open => open ? {host, port} : null)));
        }
        const results = await Promise.all(promises);
        results.filter(r => r !== null).forEach(r => {
            console.log(`[+] Treffer auf ${r.host}:${r.port}`);
        });
    }
    console.log('Radar-Scan beendet.');
}

main();
