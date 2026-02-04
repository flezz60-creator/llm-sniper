const net = require('net');

async function checkAny(host) {
    // Check ports 22, 80, 443, 3000, 18789
    const ports = [22, 80, 443, 3000, 18789];
    for (const port of ports) {
        const open = await new Promise((resolve) => {
            const socket = new net.Socket();
            socket.setTimeout(100);
            socket.on('connect', () => { socket.destroy(); resolve(true); });
            socket.on('timeout', () => { socket.destroy(); resolve(false); });
            socket.on('error', () => { socket.destroy(); resolve(false); });
            socket.connect(port, host);
        });
        if (open) return port;
    }
    return null;
}

async function main() {
    const subnet = '192.168.188.';
    console.log(`Reconnaissance mission start. Scanning ${subnet}0/24...`);
    const results = [];
    for (let i = 1; i < 255; i++) {
        const host = subnet + i;
        if (i === 20) continue;
        results.push(checkAny(host).then(port => {
            if (port) console.log(`[TARGET ACQUIRED] Host ${host} found (Port ${port} open)`);
        }));
        if (i % 20 === 0) await Promise.all(results);
    }
    await Promise.all(results);
    console.log('Mission complete.');
}

main();
