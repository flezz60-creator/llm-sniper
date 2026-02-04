const net = require('net');

async function checkPort(host, port) {
    return new Promise((resolve) => {
        const socket = new net.Socket();
        socket.setTimeout(250);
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
    const port = 22;
    console.log(`Suche Ubuntu-Flanke auf Port ${port} im Subnetz ${subnet}0/24...`);
    
    // Scan in chunks to avoid overwhelming or OS limits
    for (let i = 1; i < 255; i++) {
        const host = subnet + i;
        if (await checkPort(host, port)) {
            console.log(`[!] ZIEL ERFASST: SSH aktiv auf ${host}`);
        }
    }
    console.log('Suche abgeschlossen.');
}

main();
