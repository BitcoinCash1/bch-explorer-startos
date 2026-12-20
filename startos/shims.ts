/**
 * Runtime patches applied to the prebuilt explorer images before their daemons
 * start. The frontend and backend images are published upstream and cannot be
 * rebuilt from here, so each fix is applied in place at start.
 *
 * Every backend patch is a regex replacement that no-ops when its pattern is
 * absent, so one upstream has since made unnecessary costs nothing.
 */

/**
 * Node-compatibility patches for the backend, plus three fixes that apply to
 * every backend:
 *
 * - `getblock(verbosity=2)` returns `rawtx`, not `tx`
 * - `getblock` omits `nTx`; derive `tx_count` from the tx array length
 * - `getblockstats` is unimplemented (-32601); fall back to the explorer's own
 *   local stats computation
 * - `getrawtransaction` takes boolean verbosity; Flowee uses the block hash
 *   already known to the block indexer
 * - `getindexinfo` is BCHN-only; return `{}` so the indexer skips BCHN indexes
 * - `getchaintips` is unimplemented; return `[]` so orphan tracking no-ops
 * - `validateaddress` omits `scriptPubKey`, which the Electrum scripthash path
 *   needs — install a checksum-verifying CashAddr/Base58Check → scriptPubKey
 *   decoder for the chain in `STARTOS_CASHADDR_PREFIX`, and wrap it.
 *   CashAddr's single-case rule includes the prefix. Only on Flowee
 *   (`STARTOS_NODE`), whose `validateaddress` rejects every CashAddr,
 *   does a verified decode also overturn the node's `isvalid: false`
 * - `getrawmempool` / `getmempoolinfo` entries lack the fields the frontend
 *   reads (`vsize`, `fees.base`, ancestor/descendant counts, `feePerSize`)
 * - `websocket-handler` drops `bytesPerSecond=0` from the init payload on a
 *   truthy check, so a quiet mempool leaves Minimum fee, Unconfirmed, Memory
 *   Usage and Incoming Transactions stuck on their loading placeholders
 * - `blocks.tx_count` is `smallint unsigned` (max 65535) but BCH blocks exceed
 *   that, so the miner indexer retries an out-of-range INSERT forever and every
 *   indexed-state widget stays blank. Widen it for fresh installs, and force an
 *   idempotent ALTER for installs already past that migration
 * - `statistics.js` filters the mempool by truthy `feePerSize`, dropping
 *   zero-fee transactions
 */
export const backendCompatPatch = `const fs=require('fs');
function p(file,re,s){const c=fs.readFileSync(file,'utf8');const n=c.replace(re,s);if(c!==n){fs.writeFileSync(file,n);console.log('[compat-shim] patched',file);} else {console.log('[compat-shim] no-op',file);} }
p('/backend/package/api/blocks.js',
  /const verboseBlock = await bitcoin_client_1\\.default\\.getBlock\\(blockHash, 2\\);/,
  'const verboseBlock = await bitcoin_client_1.default.getBlock(blockHash, 2); verboseBlock.tx = verboseBlock.tx || verboseBlock.rawtx || [];');
p('/backend/package/api/blocks.js',
  /if \\(!block\\.stale\\) \\{\\s*return bitcoin_client_1\\.default\\.getBlockStats\\(block\\.id\\);\\s*\\}/,
  "if (!block.stale) {\\n            try { return await bitcoin_client_1.default.getBlockStats(block.id); }\\n            catch (e) { const m=((e&&e.message)||'')+''; const c=e&&e.code; if (c!==-32601 && !/method not found/i.test(m)) throw e; /* [compat-shim] getblockstats unsupported; computing locally (silenced to avoid log spam during indexing) */ }\\n        }");
p('/backend/package/api/blocks.js',
  /(\\.\\$getTransactionExtendedRetry\\(\\s*(?:txIds\\[0\\]|txid),\\s*false,\\s*false,\\s*false,\\s*addMempoolData)\\s*,?\\s*\\)/g,
  '$1, blockHash)');
p('/backend/package/api/transaction-utils.js',
  /(\\$getTransactionExtended(?:Retry)?\\(\\s*tx[Ii]d,\\s*addPrevouts = false,\\s*lazyPrevouts = false,\\s*forceCore = false,\\s*addMempoolData = false)\\s*,?\\s*\\)/g,
  '$1, blockHash)');
p('/backend/package/api/transaction-utils.js',
  /(this\\.\\$getTransactionExtended\\(txid, addPrevouts, lazyPrevouts, (?:forceCore|true), addMempoolData)\\)/g,
  '$1, blockHash)');
p('/backend/package/api/transaction-utils.js',
  /(\\.\\$getRawTransaction\\(\\s*txId,\\s*false,\\s*addPrevouts,\\s*lazyPrevouts)\\s*,?\\s*\\)/g,
  '$1, blockHash)');
p('/backend/package/api/bitcoin/bitcoin-api.js',
  /(\\$getRawTransaction\\(\\s*txId,\\s*skipConversion = false,\\s*addPrevout = false,\\s*lazyPrevouts = false)\\s*,?\\s*\\)/,
  '$1, blockHash)');
p('/backend/package/api/bitcoin/bitcoin-api.js',
  /\\.getRawTransaction\\(txId, 2, '', true\\)/,
  '.getRawTransaction(txId, true, ...(this.bitcoindClient.__floweePatched && blockHash ? [blockHash] : []))');
p('/backend/package/api/bitcoin/bitcoin-api.js',
  /(block_height: )([^,\\n]+\\.getCurrentBlockHeight\\(\\) - transaction\\.confirmations \\+ 1),/,
  '$1transaction.startosBlockHeight ?? ($2),');
p('/backend/package/api/bitcoin/bitcoin-api.js',
  /tx_count: block\\.nTx,/,
  'tx_count: (block.nTx != null ? block.nTx : ((block.tx && block.tx.length) || (block.rawtx && block.rawtx.length) || 0)),');
p('/backend/package/api/bitcoin/bitcoin-api.js',
  /if \\(e\\.message\\.startsWith\\('The genesis block coinbase'\\)\\)/,
  "if (e && e.message && e.message.startsWith('The genesis block coinbase'))");
p('/backend/package/api/bitcoin/bitcoin-api.js',
  /scriptpubkey: vout\\.scriptPubKey\\.hex,/,
  'scriptpubkey: (vout.scriptPubKey && vout.scriptPubKey.hex) || "",');
p('/backend/package/api/bitcoin/bitcoin-api.js',
  /this\\.translateScriptPubKeyType\\(vout\\.scriptPubKey\\.type\\)/,
  'this.translateScriptPubKeyType((vout.scriptPubKey && vout.scriptPubKey.type) || "")');
p('/backend/package/api/bitcoin/bitcoin-api.js',
  /if \\(transaction\\.vin\\[0\\]\\.is_coinbase\\) \\{/,
  'if (!transaction.vin || !transaction.vin[0] || transaction.vin[0].is_coinbase) {');
p('/backend/package/api/bitcoin/bitcoin-api.js',
  /const prevout = (this\\.getInlinePrevout\\(rawInputs\\[i\\]\\) \\?\\?\\s*)?\\(?prevoutResolver\\s*\\?\\s*await prevoutResolver\\(vin\\.txid, vin\\.vout\\)\\s*:\\s*\\(await this\\.\\$getRawTransaction\\(vin\\.txid, false, false\\)\\)\\.vout\\[vin\\.vout\\]\\)?;\\s*vin\\.prevout = prevout;\\s*transaction_utils_1\\.default\\.addInnerScriptsToVin\\(vin\\);\\s*totalIn \\+= prevout\\.value;/,
  'try { const prevout = $1(prevoutResolver ? await prevoutResolver(vin.txid, vin.vout) : ((tx) => (tx && tx.vout ? tx.vout[vin.vout] : null))(await this.$getRawTransaction(vin.txid, false, false))); vin.prevout = prevout; transaction_utils_1.default.addInnerScriptsToVin(vin); if (prevout && prevout.value != null) totalIn += prevout.value; } catch (eFee) { console.warn("[address-txs] fee-prevout skip", vin.txid, (eFee && eFee.message) || eFee); }');
p('/backend/package/api/bitcoin/electrum-api.js',
  /const tx = \\(await this\\.\\$getRawTransaction\\(history\\[i\\]\\.tx_hash, false, true\\)\\);\\s*transactions\\.push\\(tx\\);/g,
  'try { const tx = (await this.$getRawTransaction(history[i].tx_hash, false, true)); transactions.push(tx); } catch (eTx) { console.warn("[address-txs] skip", history[i] && history[i].tx_hash, (eTx && eTx.message) || eTx); }');
p('/backend/package/api/bitcoin/bitcoin.routes.js',
  /\\(0, (api_\\d+)\\.handleError\\)\\(req, res, 500, 'Failed to get address transactions'\\);/,
  "console.error('[address-txs]', req.params && req.params.address, e && (e.stack || e.message || e)); (0, $1.handleError)(req, res, 500, 'Failed to get address transactions');");
p('/backend/package/indexer.js',
  /const indexes = await bitcoin_client_1\\.default\\.getIndexInfo\\(\\);/,
  "let indexes; try { indexes = await bitcoin_client_1.default.getIndexInfo(); } catch (e) { const m=((e&&e.message)||'')+''; const c=e&&e.code; if (c!==-32601 && !/method not found|unimplemented/i.test(m)) throw e; console.warn('[compat-shim] getindexinfo unsupported; assuming no BCHN indexes'); indexes = {}; }");
p('/backend/package/api/chain-tips.js',
  /this\\.chainTips = await bitcoin_client_1\\.default\\.getChainTips\\(\\);/,
  "try { this.chainTips = await bitcoin_client_1.default.getChainTips(); } catch (e) { const m=((e&&e.message)||'')+''; const c=e&&e.code; if (c!==-32601 && !/method not found|unimplemented/i.test(m)) throw e; if (!global.__shimChainTipsLogged) { console.warn('[compat-shim] getchaintips unsupported; orphan tracking disabled (logged once)'); global.__shimChainTipsLogged = true; } this.chainTips = []; }");
const SHIM = "module.exports=function(t){if(t.__cashaddrShim)return;t.__cashaddrShim=true;const o=t.validateAddress.bind(t);const crypto=require('crypto');const PREFIX=process.env.STARTOS_CASHADDR_PREFIX||'bitcoincash';const MAINNET=PREFIX==='bitcoincash';const FLOWEE=process.env.STARTOS_NODE==='flowee';const C='qpzry9x8gf2tvdw0s3jn54khce6mua7l';const G=[0x98f2bc8e61n,0x79b76d99e2n,0xf33e5fb3c4n,0xae2eabe2a8n,0x1e4f43e470n];function pm(v){let c=1n;for(const d of v){const c0=c>>35n;c=((c&0x07ffffffffn)<<5n)^BigInt(d);for(let i=0;i<5;i++)if((c0>>BigInt(i))&1n)c^=G[i];}return c^1n;}function hex(b){return b.map(x=>x.toString(16).padStart(2,'0')).join('');}function decCA(a){if(typeof a!=='string')return null;if(a!==a.toLowerCase()&&a!==a.toUpperCase())return null;const i=a.indexOf(':');if(i>=0&&a.slice(0,i).toLowerCase()!==PREFIX)return null;const s=i>=0?a.slice(i+1):a;const d=[];for(const c of s.toLowerCase()){const v=C.indexOf(c);if(v<0)return null;d.push(v);}if(d.length<9)return null;const pv=[...PREFIX].map(c=>c.charCodeAt(0)&31);if(pm([...pv,0,...d])!==0n)return null;let ac=0,b=0;const out=[];for(const v of d.slice(0,-8)){ac=((ac<<5)|v)&0xffff;b+=5;if(b>=8){b-=8;out.push((ac>>b)&0xff);}}if(b>=5||(ac&((1<<b)-1)))return null;const ver=out[0],ty=(ver>>3)&0x0f,sz=ver&7,h=out.slice(1);if(ver&0x80)return null;if(!((sz===0&&h.length===20)||(sz===3&&h.length===32)))return null;const hx=hex(h);if((ty===0||ty===2)&&h.length===20)return '76a914'+hx+'88ac';if((ty===1||ty===3)&&h.length===20)return 'a914'+hx+'87';if((ty===1||ty===3)&&h.length===32)return 'aa20'+hx+'87';return null;}const B='123456789ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz';function decLG(a){if(typeof a!=='string'||a.length<25||a.length>35)return null;let n=0n;for(const c of a){const v=B.indexOf(c);if(v<0)return null;n=n*58n+BigInt(v);}const by=[];while(n>0n){by.unshift(Number(n&0xffn));n>>=8n;}for(const c of a){if(c==='1')by.unshift(0);else break;}if(by.length!==25)return null;const ck=crypto.createHash('sha256').update(crypto.createHash('sha256').update(Buffer.from(by.slice(0,21))).digest()).digest();for(let i=0;i<4;i++)if(ck[i]!==by[21+i])return null;const v=by[0],hx=hex(by.slice(1,21));if(v===(MAINNET?0:0x6f))return '76a914'+hx+'88ac';if(v===(MAINNET?5:0xc4))return 'a914'+hx+'87';return null;}t.validateAddress=async function(a){const x=(await o(a))||{};if(x.isvalid&&!x.scriptPubKey){const s=decCA(x.address||a)||decLG(x.address||a);if(s)x.scriptPubKey=s;}if(!x.isvalid&&FLOWEE){const s=decCA(a)||decLG(a);if(s){x.isvalid=true;x.address=x.address||a;x.scriptPubKey=s;}}return x;};const omi=t.getMempoolInfo&&t.getMempoolInfo.bind(t);if(omi){t.getMempoolInfo=async function(){const r=await omi();if(!r)return r;const sz=r.size||0,by=r.bytes||0;if(r.usage==null)r.usage=by*3;if(r.maxmempool==null)r.maxmempool=300000000;if(r.mempoolminfee==null)r.mempoolminfee=0.00001;if(r.minrelaytxfee==null)r.minrelaytxfee=0.00001;if(r.total_fee==null)r.total_fee=0;if(r.loaded==null)r.loaded=true;return r;};}const orm=t.getRawMemPool&&t.getRawMemPool.bind(t);if(orm){t.getRawMemPool=async function(verbose){const r=await orm(verbose);if(!verbose||!r||typeof r!=='object'||Array.isArray(r))return r;for(const k in r){const e=r[k];if(!e||typeof e!=='object')continue;const fee=typeof e.fee==='number'?e.fee:0;const sz=e.size||0;if(e.feePerSize==null){e.feePerSize=sz>0?(fee*1e8/sz):0;}if(e.vsize==null)e.vsize=sz;if(!e.fees||typeof e.fees!=='object')e.fees={base:fee,modified:fee,ancestor:fee,descendant:fee};const dep=Array.isArray(e.depends)?e.depends:[];if(e.ancestorcount==null)e.ancestorcount=dep.length+1;if(e.descendantcount==null)e.descendantcount=1;if(e.ancestorsize==null)e.ancestorsize=sz;if(e.descendantsize==null)e.descendantsize=sz;if(e.wtxid==null)e.wtxid=k;if(!Array.isArray(e.spentby))e.spentby=[];}return r;};}const ogme=t.getMempoolEntry&&t.getMempoolEntry.bind(t);let _meCache=null;let _meCacheTime=0;let _meCacheP=null;t.getMempoolEntry=async function(txid){if(ogme){try{return await ogme(txid);}catch(e){}}const now=Date.now();if(!_meCache||now-_meCacheTime>30000){if(!_meCacheP){_meCacheP=t.getRawMemPool(true).then(r=>{_meCache=r;_meCacheTime=Date.now();_meCacheP=null;return r;});}await _meCacheP;}if(_meCache&&_meCache[txid])return _meCache[txid];return{fees:{base:0,modified:0,ancestor:0,descendant:0},size:0,fee:0,vsize:0};};};";
fs.writeFileSync('/backend/package/api/bitcoin/cashaddr-shim.js', SHIM);
{ const f='/backend/package/api/bitcoin/bitcoin-client.js'; const c=fs.readFileSync(f,'utf8'); if(!c.includes('cashaddr-shim')){ fs.writeFileSync(f, c + "\\nrequire('./cashaddr-shim')(exports.default);\\n"); console.log('[compat-shim] compat-shim installed (cashaddr+mempool)'); } else { console.log('[compat-shim] compat-shim no-op'); } }
p('/backend/package/api/websocket-handler.js',
  /if \\(data\\[property\\]\\) \\{/,
  'if (data[property] != null) {');
p('/backend/package/api/database-migration.js',
  /tx_count\` smallint unsigned/g,
  'tx_count\` int unsigned');
p('/backend/package/api/database-migration.js',
  /async \\$initializeOrMigrateDatabase\\(\\) \\{\\s*logger_1\\.default\\.debug\\('MIGRATIONS: Running migrations'\\);/,
  "async $initializeOrMigrateDatabase() { logger_1.default.debug('MIGRATIONS: Running migrations'); try { await database_1.default.query('ALTER TABLE blocks MODIFY \`tx_count\` int unsigned NOT NULL DEFAULT 0'); } catch (e) { /* table may not exist yet on first run; smallint→int alter is idempotent and harmless to retry */ }");
p('/backend/package/api/statistics/statistics.js',
  /memPoolArray\\.filter\\(\\(tx\\) => tx\\.feePerSize\\)/,
  'memPoolArray.filter((tx) => tx.feePerSize != null)');`

/**
 * Flowee reads transactions at any depth when supplied the block hash.
 * Hashless reads search only the mempool and the last six blocks.
 * Loaded through `NODE_OPTIONS=--require` from the cache volume.
 */
export const floweeRequireHook = `;(function () {
  try {
    var net = require('net')
    var crypto = require('crypto')
    var Client = require('/backend/package/rpc-api/index').Client
    if (Client.prototype.__floweePatched) return
    Client.prototype.__floweePatched = true

    var NOT_FOUND = 'No such mempool or blockchain transaction'
    var HASH = /^[0-9a-fA-F]{64}$/
    var isVerbose = function (v) { return !(v === 0 || v === false) }

    // One connection to Fulcrum, opened on first use and again after it drops.
    var conn = null
    var nextId = 1
    function connect(host, port) {
      var c = { socket: net.connect({ host: host, port: port }), buf: '', pending: new Map() }
      var drop = function (err) {
        if (conn === c) conn = null
        c.pending.forEach(function (p) { clearTimeout(p.timer); p.reject(err) })
        c.pending.clear()
      }
      c.socket.setEncoding('utf8')
      c.socket.on('data', function (chunk) {
        c.buf += chunk
        var nl
        while ((nl = c.buf.indexOf('\\n')) >= 0) {
          var line = c.buf.slice(0, nl)
          c.buf = c.buf.slice(nl + 1)
          var msg
          try { msg = JSON.parse(line) } catch (e) { continue }
          var p = msg && c.pending.get(msg.id)
          if (!p) continue
          c.pending.delete(msg.id)
          clearTimeout(p.timer)
          if (msg.error) {
            var err = new Error((msg.error && msg.error.message) || String(msg.error))
            err.fromFulcrum = true
            p.reject(err)
          } else {
            p.resolve(msg.result)
          }
        }
      })
      c.socket.on('error', drop)
      c.socket.on('close', function () { drop(new Error('Fulcrum closed the connection')) })
      return c
    }
    // A request written as Fulcrum drops an idle connection is sent once more.
    function electrum(method, params, retried) {
      var host = process.env.ELECTRUM_HOST
      var port = Number(process.env.ELECTRUM_PORT)
      if (!host || !port) return Promise.reject(new Error('Fulcrum is not reachable yet'))
      if (!conn || !conn.socket.writable) conn = connect(host, port)
      var c = conn
      var id = nextId++
      return new Promise(function (resolve, reject) {
        var timer = setTimeout(function () {
          c.pending.delete(id)
          if (c.socket.connecting) c.socket.destroy()
          var err = new Error('Fulcrum did not answer ' + method)
          err.timedOut = true
          reject(err)
        }, 15000)
        c.pending.set(id, { resolve: resolve, reject: reject, timer: timer })
        c.socket.write(JSON.stringify({ jsonrpc: '2.0', id: id, method: method, params: params }) + '\\n')
      }).catch(function (err) {
        if (err.fromFulcrum || err.timedOut || retried) throw err
        return electrum(method, params, true)
      })
    }

    async function indexBlockHash(txid) {
      try {
        var found = await electrum('blockchain.transaction.get_confirmed_blockhash', [txid])
        if (!found || typeof found.block_hash !== 'string' || !HASH.test(found.block_hash)) {
          throw new Error('Fulcrum did not return a confirming block hash')
        }
        return found.block_hash
      } catch (err) {
        if (err.fromFulcrum && /no confirmed transaction/i.test(err.message)) return null
        throw err
      }
    }

    async function requireIndexAtFloweeTip(client) {
      var tip = await electrum('blockchain.headers.get_tip', [])
      if (!tip || typeof tip.hex !== 'string' || !/^[0-9a-f]{160}$/i.test(tip.hex)) {
        throw new Error('Fulcrum did not return a tip header')
      }
      var firstHash = crypto.createHash('sha256').update(Buffer.from(tip.hex, 'hex')).digest()
      var indexHash = crypto.createHash('sha256').update(firstHash).digest().reverse().toString('hex')
      if (indexHash !== await client.getBestBlockHash()) {
        throw new Error('Fulcrum has not indexed the Flowee chain tip')
      }
    }

    var getRawTransaction = Client.prototype.getRawTransaction
    async function readFromBlock(client, txid, verbose, hash, header) {
      var tx = await getRawTransaction.call(client, txid, verbose, hash)
      if (!verbose) return tx
      var block = header || await client.getBlockHeader(hash, true)
      return Object.assign(tx, {
        blockhash: hash,
        startosBlockHeight: block.height,
        confirmations: Math.max(0, block.confirmations),
        blocktime: block.time,
        time: block.time,
      })
    }

    async function readConfirmed(client, txid, verbose, hash) {
      var header = await client.getBlockHeader(hash, true)
      if (header.confirmations <= 0) throw new Error('Fulcrum block is not on the Flowee active chain')
      return readFromBlock(client, txid, verbose, hash, header)
    }

    Client.prototype.getRawTransaction = async function (txid, verbosity, blockHash) {
      var verbose = isVerbose(verbosity)
      if (typeof blockHash === 'string' && HASH.test(blockHash)) {
        return readFromBlock(this, txid, verbose, blockHash)
      }
      var lookupError
      try {
        var indexedHash = await indexBlockHash(txid)
        if (indexedHash) return await readConfirmed(this, txid, verbose, indexedHash)
      } catch (err) {
        lookupError = err
      }
      try {
        return await getRawTransaction.call(this, txid, verbose)
      } catch (err) {
        if (!/no such mempool transaction/i.test(err.message)) throw err
      }
      if (lookupError) throw lookupError

      // The first miss may predate Fulcrum catching up.
      await requireIndexAtFloweeTip(this)
      var recheckedHash = await indexBlockHash(txid)
      if (recheckedHash) return readConfirmed(this, txid, verbose, recheckedHash)
      throw new Error(NOT_FOUND)
    }

    var getBlock = Client.prototype.getBlock
    Client.prototype.getBlock = function (hash, verbosity) {
      var self = this
      var block = getBlock.call(self, hash, isVerbose(verbosity))
      if (verbosity !== 2) return block
      return block.then(function (b) {
        if (!b || !Array.isArray(b.tx) || !b.tx.length || typeof b.tx[0] !== 'string') return b
        return Promise.all(
          b.tx.map(function (txid) { return readFromBlock(self, txid, true, b.hash || hash, b) }),
        ).then(function (txs) { return Object.assign({}, b, { tx: txs }) })
      })
    }

    var getRawMemPool = Client.prototype.getRawMemPool
    Client.prototype.getRawMemPool = function (verbose) {
      if (verbose == null) return getRawMemPool.call(this)
      return getRawMemPool.call(this, verbose)
    }

    console.log('[flowee-shim] Client patched (getBlock+getRawTransaction+getRawMemPool)')
  } catch (e) {
    console.error('[flowee-shim] error:', e.message)
  }
})()
`

/**
 * The frontend image ships its pool SVGs under
 * `/resources/mining-pools/`. The old shim proxied that path to
 * bchexplorer.cash, which now returns 403 (browser proof-of-work), so every
 * cube showed a broken "Logo of Unknown mining pool" image. Serve the local
 * files. Only re-add the proxy if a future image has no SVGs.
 */
export const nginxMiningPoolsProxy = [
  `CONF=/etc/nginx/conf.d/nginx-explorer.conf`,
  `POOLS=/var/www/explorer/browser/resources/mining-pools`,
  `MARKER='location /resources/mining-pools/'`,
  `if grep -qF "$MARKER" "$CONF" 2>/dev/null; then`,
  `  awk 'BEGIN{s=0} $0 ~ /location \\/resources\\/mining-pools\\// {s=1; next} s && /}/ {s=0; next} !s {print}' "$CONF" > "$CONF.tmp" && mv "$CONF.tmp" "$CONF"`,
  `  echo "[frontend-shim] mining-pools proxy removed"`,
  `fi`,
  `HAS_LOCAL=$(ls "$POOLS"/*.svg 2>/dev/null | head -1)`,
  `if [ -n "$HAS_LOCAL" ]; then`,
  `  echo "[frontend-shim] serving local mining-pool SVGs"`,
  `else`,
  `  sed -i 's|location /resources {|location /resources/mining-pools/ {\\n\\t\\tproxy_pass https://bchexplorer.cash/resources/mining-pools/;\\n\\t\\tproxy_ssl_server_name on;\\n\\t\\texpires 7d;\\n\\t\\tadd_header Cache-Control "public";\\n\\t}\\n\\tlocation /resources {|' "$CONF"`,
  `  echo "[frontend-shim] mining-pools proxy added (no local SVGs)"`,
  `fi`,
].join('\n')

/**
 * The image's nginx template only routes mainnet `/api/` paths. On any other
 * chain the frontend calls `/<network>/api/...`, which has no proxy and 502s.
 * These blocks strip the network prefix and forward to the same backend — one
 * backend serves one chain, chosen by `EXPLORER_NETWORK`. They reuse the
 * image's own `__…__` placeholders so its entrypoint substitutes the real
 * backend host and port.
 *
 * The alternation must list the network names the *frontend* uses, which are
 * this package's `ExplorerNetwork` values — not the node's own spelling.
 *
 * The backend's `internal/` routes are refused first: nginx tries regex
 * locations in file order, and the backend routes case-insensitively. The
 * pattern is unanchored because the `/ws` locations' rewrite can also reach them.
 */
export const nginxNetworkRoutes = [
  `CONF=/etc/nginx/conf.d/nginx-explorer.conf`,
  `MARKER='# startos-network-routes'`,
  `if grep -qF "$MARKER" "$CONF" 2>/dev/null; then echo "[frontend-shim] network routes already present"; exit 0; fi`,
  `echo 'location ~* api/(v1/)?internal {' >> "$CONF"`,
  `echo '    return 403;' >> "$CONF"`,
  `echo '}' >> "$CONF"`,
  `echo 'location ~ ^/(chipnet|testnet4|scalenet|testnet)/api/v1/ws$ {' >> "$CONF"`,
  `echo '    rewrite ^/[^/]+(/api/v1/ws)$ $1 break;' >> "$CONF"`,
  `echo '    proxy_pass http://__EXPLORER_BACKEND_MAINNET_HTTP_HOST__:__EXPLORER_BACKEND_MAINNET_HTTP_PORT__;' >> "$CONF"`,
  `echo '    proxy_http_version 1.1;' >> "$CONF"`,
  `echo '    proxy_set_header Upgrade $http_upgrade;' >> "$CONF"`,
  `echo '    proxy_set_header Connection "Upgrade";' >> "$CONF"`,
  `echo '}' >> "$CONF"`,
  `echo 'location ~ ^/(chipnet|testnet4|scalenet|testnet)/ws$ {' >> "$CONF"`,
  `echo '    rewrite ^/[^/]+(/ws)$ $1 break;' >> "$CONF"`,
  `echo '    proxy_pass http://__EXPLORER_BACKEND_MAINNET_HTTP_HOST__:__EXPLORER_BACKEND_MAINNET_HTTP_PORT__;' >> "$CONF"`,
  `echo '    proxy_http_version 1.1;' >> "$CONF"`,
  `echo '    proxy_set_header Upgrade $http_upgrade;' >> "$CONF"`,
  `echo '    proxy_set_header Connection "Upgrade";' >> "$CONF"`,
  `echo '}' >> "$CONF"`,
  `echo 'location ~ ^/(chipnet|testnet4|scalenet|testnet)/api/v1/(.*)$ {' >> "$CONF"`,
  `echo '    rewrite ^/[^/]+/api/v1/(.*)$ /api/v1/$1 break;' >> "$CONF"`,
  `echo '    proxy_pass http://__EXPLORER_BACKEND_MAINNET_HTTP_HOST__:__EXPLORER_BACKEND_MAINNET_HTTP_PORT__;' >> "$CONF"`,
  `echo '}' >> "$CONF"`,
  `echo 'location ~ ^/(chipnet|testnet4|scalenet|testnet)/api/(.*)$ {' >> "$CONF"`,
  `echo '    rewrite ^/[^/]+/api/(.*)$ /api/v1/$1 break;' >> "$CONF"`,
  `echo '    proxy_pass http://__EXPLORER_BACKEND_MAINNET_HTTP_HOST__:__EXPLORER_BACKEND_MAINNET_HTTP_PORT__;' >> "$CONF"`,
  `echo '}' >> "$CONF"`,
  `echo "$MARKER" >> "$CONF"`,
  `echo "[frontend-shim] network routes added"`,
].join('\n')

/**
 * The compiled `hex2ascii` pipe strips only U+FFFD and literal `\0`, so raw
 * control bytes in coinbase scriptsig and OP_RETURN payloads render as box
 * glyphs. The repo's own miner-tag parser already strips the same range.
 *
 * The frontend image is Alpine and ships only sh, sed and awk. GNU sed
 * interprets `\x00` in the replacement as a literal NUL byte, so the needle and
 * replacement are passed through the environment to busybox awk, which
 * preserves them byte for byte. Angular emits one chunk per locale, so every
 * chunk carrying the pipe is patched.
 */
export const frontendHex2Ascii = [
  `NEEDLE='.replace(/\\\\0/g,\`\`)'`,
  `REPL='.replace(/\\\\0/g,\`\`).replace(/[\\x00-\\x1F\\x7F-\\x9F]/g,\`\`)'`,
  `MARK='/[\\x00-\\x1F'`,
  `export NEEDLE REPL MARK`,
  `total=0`,
  `for f in $(find /var/www/explorer/browser -name 'chunk-*.js' 2>/dev/null); do ` +
    `grep -F -q "$MARK" "$f" && continue; ` +
    `grep -F -q "$NEEDLE" "$f" || continue; ` +
    `awk 'BEGIN{n=ENVIRON["NEEDLE"];r=ENVIRON["REPL"];nl=length(n);}{line=$0;out="";while((p=index(line,n))>0){out=out substr(line,1,p-1) r;line=substr(line,p+nl);}print out line;}' "$f" > "$f.tmp" 2>/dev/null ` +
    `&& mv "$f.tmp" "$f" ` +
    `&& total=$((total+1)); ` +
    `done`,
  `echo "[frontend-shim] patched $total hex2ascii chunk(s)"`,
].join('; ')
