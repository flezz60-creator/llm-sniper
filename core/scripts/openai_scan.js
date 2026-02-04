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
    const subnet = '192.168.188.';
    const port = 1234;
    console.log(`Searching for OpenAI API on port ${port}...`);
    for (let i = 1; i < 255; i++) {
        const host = subnet + i;
        if (await checkPort(host, port)) {
            console.log(`[!] FOUND OPENAI API on ${host}:${port}`);
        }
    }
    console.log('Scan complete.');
}

main();
