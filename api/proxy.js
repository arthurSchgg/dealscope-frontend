// Same-origin bridge. Never exposes backend credentials or owner API token.
const https = require('node:https');
const METHODS = new Set(['GET','HEAD','POST','PUT','PATCH','DELETE']);
const MAX = 256 * 1024;

module.exports = async function handler(req,res) {
  res.setHeader('Cache-Control','private, no-store');
  if (!METHODS.has(req.method)) return res.status(405).end();
  let origin;
  try {
    origin = new URL(process.env.BACKEND_ORIGIN || '');
    if (origin.protocol !== 'https:' || origin.username || origin.password ||
        origin.pathname !== '/' || origin.search || origin.hash ||
        origin.port) throw new Error('invalid origin');
  } catch { return res.status(503).json({message:'Backend ainda não configurado'}); }
  const route = req.query.route;
  if (typeof route !== 'string' || !/^\/(?:api\/v1(?:\/[A-Za-z0-9_\-]+)*|login|logout)$/.test(route)) {
    return res.status(404).end();
  }
  const destination = new URL(route,origin);
  for (const [key,value] of Object.entries(req.query)) {
    if(key === 'route') continue;
    for(const item of Array.isArray(value)?value:[value]) {
      if(typeof item === 'string') destination.searchParams.append(key,item);
    }
  }
  const headers = {};
  for (const key of ['accept','content-type','cookie','x-csrf-token','x-xsrf-token']) {
    if (typeof req.headers[key] === 'string') headers[key] = req.headers[key];
  }
  let body;
  if (!['GET','HEAD'].includes(req.method)) {
    try {
      if (typeof req.body === 'string') body = Buffer.from(req.body);
      else if (Buffer.isBuffer(req.body)) body = req.body;
      else if (req.body != null) {
        if ((headers['content-type'] || '').includes('application/x-www-form-urlencoded')) {
          const form = new URLSearchParams();
          for(const [k,v] of Object.entries(req.body)) {
            for(const item of Array.isArray(v)?v:[v]) form.append(k,String(item));
          }
          body = Buffer.from(form.toString());
        } else body = Buffer.from(JSON.stringify(req.body));
      }
      if(body && body.length > MAX) return res.status(413).end();
      if(body) headers['content-length'] = body.length;
    } catch { return res.status(400).end(); }
  }
  await new Promise(resolve => {
    const upstream = https.request(destination,{method:req.method,headers,timeout:25000},response=>{
      res.statusCode = response.statusCode || 502;
      for (const key of ['content-type','content-encoding','content-language','www-authenticate']) {
        if(response.headers[key]) res.setHeader(key,response.headers[key]);
      }
      const cookies = response.headers['set-cookie'];
      if(cookies) res.setHeader('Set-Cookie',cookies.map(c=>c.replace(/;\s*Domain=[^;]*/ig,'')));
      if(response.headers.location) {
        try {
          const target = new URL(response.headers.location,destination);
          if(target.origin !== origin.origin) {
            response.resume(); res.status(502).end(); resolve(); return;
          }
          res.setHeader('Location',target.pathname+target.search+target.hash);
        } catch { response.resume();res.status(502).end();resolve();return; }
      }
      response.on('error',()=>{if(!res.headersSent)res.status(502).end();else res.destroy();resolve();});
      response.on('end',resolve);
      response.pipe(res);
    });
    upstream.on('timeout',()=>upstream.destroy());
    upstream.on('error',()=>{if(!res.headersSent)res.status(502).json({message:'Backend indisponível'});else res.destroy();resolve();});
    if(body) upstream.write(body);
    upstream.end();
  });
};
