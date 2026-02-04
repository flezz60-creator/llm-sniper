const net = require('net');

async function checkPort(host, port) {
    return new Promise((resolve) => {
        const socket = new net.Socket();
        socket.setTimeout(300);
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
    console.log(`Scanning port 22 on ${subnet}0/24...`);
    for (let i = 1; i < 255; i++) {
        const host = subnet + i;
        if (i === 20) continue;
        const open = await checkPort(host, 22);
        if (open) {
            console.log(`[+] SSH found on ${host}`);
        }
    }
    console.log('Scan complete.');
}

main();
