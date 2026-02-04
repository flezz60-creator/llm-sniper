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
    const ports = [22, 80, 443, 3000, 5000, 8000, 8080, 9000];
    console.log(`Scanning common ports on ${subnet}0/24...`);
    const tasks = [];
    for (let i = 1; i < 255; i++) {
        const host = subnet + i;
        if (i === 20) continue;
        for (const port of ports) {
            tasks.push(checkPort(host, port).then(open => {
                if (open) console.log(`[+] ${host}:${port} is OPEN`);
            }));
        }
    }
    await Promise.all(tasks);
    console.log('Scan complete.');
}

main();
