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
    const ports = [22, 80, 443, 3000, 8080, 9000, 9090, 18789];
    console.log(`Scanning subnet ${subnet}0/24 for any signs of life...`);
    
    for (let i = 1; i < 255; i++) {
        const host = subnet + i;
        // Parallel scan for ports on this host
        const promises = ports.map(port => checkPort(host, port).then(open => open ? port : null));
        const results = await Promise.all(promises);
        const openPorts = results.filter(p => p !== null);
        
        if (openPorts.length > 0) {
            console.log(`[!] HOST FOUND: ${host} | Ports: ${openPorts.join(', ')}`);
        }
    }
    console.log('Scan complete.');
}

main();
