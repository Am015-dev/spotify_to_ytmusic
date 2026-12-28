// node tools/night-serve.js [port]: the night look on this machine, from night/ (tools/night-build.py)
const http = require('http'), fs = require('fs'), path = require('path'), D = path.join(__dirname, '../night');
const srv = http.createServer((q, r) => { const u = q.url.split('?')[0], m = u.startsWith('/models/'); const f = path.join(D, m ? 'models/' + path.basename(u) : 'index.html'); if (!fs.existsSync(f)) { r.statusCode = 404; return r.end(); } r.setHeader('content-type', m ? 'text/javascript' : 'text/html; charset=utf-8'); r.end(fs.readFileSync(f)); });
module.exports = srv; if (require.main === module) srv.listen(+process.argv[2] || 8123, () => console.log('http://localhost:' + srv.address().port + '/?look=night'));
