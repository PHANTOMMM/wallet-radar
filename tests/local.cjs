const app = require('next')({dev:false});
const http = require('node:http');
process.umask(0o077);
app.prepare().then(()=>http.createServer(app.getRequestHandler()).listen(process.cwd()+'/tests/radar.sock',()=>console.log('listening')));
