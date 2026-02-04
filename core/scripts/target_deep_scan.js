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
    const target = '192.168.178.21';
    console.log(`Tiefenscan auf Ziel ${target}...`);
    
    const ports = [];
    for(let i=1; i<=10000; i++) ports.push(i);

    const BATCH_SIZE = 100;
    for (let i = 0; i < ports.length; i += BATCH_SIZE) {
        const batch = ports.slice(i, i + BATCH_SIZE);
        const results = await Promise.all(batch.map(p => checkPort(target, p).then(open => open ? p : null)));
        results.filter(p => p !== null).forEach(p => {
            console.log(`[!] GEFUNDEN: ${target}:${p}`);
        });
    }
    console.log('Tiefenscan beendet.');
}

main();
