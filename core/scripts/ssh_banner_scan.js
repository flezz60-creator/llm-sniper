const net = require('net');

async function checkSSH(host) {
    return new Promise((resolve) => {
        const socket = new net.Socket();
        socket.setTimeout(500);
        let data = '';
        socket.on('connect', () => {
            // Wait for SSH banner
        });
        socket.on('data', (d) => {
            data += d.toString();
            socket.destroy();
            resolve(data);
        });
        socket.on('timeout', () => {
            socket.destroy();
            resolve(null);
        });
        socket.on('error', () => {
            socket.destroy();
            resolve(null);
        });
        socket.connect(22, host);
    });
}

async function main() {
    const subnet = '192.168.188.';
    console.log(`Deep scanning ${subnet}0/24 for SSH banners...`);
    const results = [];
    for (let i = 1; i < 255; i++) {
        const host = subnet + i;
        if (i === 20) continue;
        results.push(checkSSH(host).then(banner => {
            if (banner) {
                console.log(`[+] Found SSH on ${host}: ${banner.trim()}`);
            }
        }));
    }
    await Promise.all(results);
    console.log('Scan complete.');
}

main();
