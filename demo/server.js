'use strict';

// Zero-dependency demo server: `node demo/server.js`, then open http://localhost:8080/demo/
const http = require('http');
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const port = Number(process.env.PORT || 8080);
const types = {'.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json'};
const token = 'demo-token';

function json(res, status, data) {
    res.writeHead(status, {'Content-Type': 'application/json'});
    res.end(JSON.stringify(data));
}

http.createServer(function (req, res) {
    const url = new URL(req.url, 'http://localhost');

    if ('POST' === req.method && '/demo/auth' === url.pathname) {
        let body = '';
        req.on('data', function (chunk) { body += chunk; });
        req.on('end', function () {
            let data = {};
            try { data = JSON.parse(body); } catch (e) {}

            return 'demo' === data.password ? json(res, 200, {token: token}) : json(res, 401, {message: 'Invalid credentials.'});
        });

        return;
    }

    if ('GET' === req.method && '/demo/me' === url.pathname) {
        return req.headers.authorization === 'Bearer ' + token
            ? json(res, 200, {username: 'john'})
            : json(res, 401, {message: 'Missing or invalid token.'});
    }

    const file = path.join(root, path.normalize(url.pathname.endsWith('/') ? url.pathname + 'index.html' : url.pathname));
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file) || !fs.statSync(file).isFile()) {
        res.writeHead(404);

        return res.end('Not found');
    }

    res.writeHead(200, {'Content-Type': types[path.extname(file)] || 'application/octet-stream'});
    fs.createReadStream(file).pipe(res);
}).listen(port, function () {
    console.log('Demo: http://localhost:' + port + '/demo/');
});
