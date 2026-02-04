const net = require('net');

async function checkPort(host, port) {
    return new Promise((resolve) => {
        const socket = new net.Socket();
        socket.setTimeout(150);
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
    const ports = [22, 80, 443, 3000, 18789];
    console.log(`Marschbefehl in das Subnetz ${subnet}0/24... Aufklärung läuft.`);
    
    for (let i = 1; i < 255; i++) {
        const host = subnet + i;
        const tasks = ports.map(port => checkPort(host, port).then(open => open ? port : null));
        const results = await Promise.all(tasks);
        const openPorts = results.filter(p => p !== null);
        
        if (openPorts.length > 0) {
            console.log(`[!] KONTAKT auf ${host} - Offene Ports: ${openPorts.join(', ')}`);
        }
    }
    console.log('Aufklärung beendet.');
}

main();
