const net = require('net');
const { exec } = require('child_process');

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

async function pingHost(host) {
    return new Promise((resolve) => {
        exec(`ping -c 1 -W 1 ${host}`, (error) => {
            resolve(!error);
        });
    });
}

async function main() {
    const subnet = '192.168.178.';
    console.log(`Großfahndung im Subnetz ${subnet}0/24...`);
    
    for (let i = 1; i < 255; i++) {
        const host = subnet + i;
        const isUp = await pingHost(host);
        if (isUp) {
            const ssh = await checkPort(host, 22);
            const web = await checkPort(host, 80);
            const alt = await checkPort(host, 8080);
            const oc = await checkPort(host, 18789);
            console.log(`[!] KONTAKT: ${host} | Up: ${isUp} | SSH: ${ssh} | 80: ${web} | 8080: ${alt} | OC: ${oc}`);
        }
    }
    console.log('Fahndung abgeschlossen.');
}

main();
