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
    const target = '192.168.178.21';
    // Let's check some high ports common for Ubuntu or custom services
    const ports = [22, 80, 443, 3000, 8080, 8081, 9000, 9090, 18789, 5000, 21, 23, 25];
    console.log(`Zweiter Anlauf auf ${target}...`);
    
    for (const p of ports) {
        if (await checkPort(target, p)) {
            console.log(`[!] ${target}:${p} ist OFFEN`);
        }
    }
    console.log('Scan beendet.');
}

main();
