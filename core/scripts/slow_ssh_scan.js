const net = require('net');

async function checkSSH(host) {
    return new Promise((resolve) => {
        const socket = new net.Socket();
        socket.setTimeout(1000);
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
        socket.connect(22, host);
    });
}

async function main() {
    const subnet = '192.168.188.';
    console.log(`Slow scanning ${subnet}0/24 for SSH...`);
    for (let i = 1; i < 255; i++) {
        const host = subnet + i;
        if (i === 20) continue;
        if (await checkSSH(host)) {
            console.log(`[!] SSH found on ${host}`);
        }
    }
    console.log('Scan complete.');
}

main();
