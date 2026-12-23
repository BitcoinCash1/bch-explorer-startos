import { storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import { sdk } from './sdk'
import {
  backendCompatPatch,
  floweeRequireHook,
  nginxRefuseInternalRoutes,
} from './shims'
import {
  apiPort,
  dbPort,
  electrumBridge,
  explorerNetwork,
  hostPort,
  nodeRpcBridge,
  readNodeRpc,
  webPort,
} from './utils'

const cacheMountpoint = '/backend/cache'
const floweeHookPath = '/backend/flowee-require-hook.js'

export const main = sdk.setupMain(async ({ effects }) => {
  console.info(i18n('Starting BCH Explorer'))

  // A `.const()` read, so choosing a different node backend re-runs main by
  // itself — the Select Node Backend action only has to write the store.
  const store = await storeJson.read().const(effects)
  const node = store?.nodePackageId ?? 'bitcoincashd'
  const dbPassword = store?.dbPassword ?? ''

  // Nothing can run without a usable node. `main` re-runs once the node changes.
  const nodeFailure = (message: string) =>
    sdk.Daemons.of(effects).addHealthCheck('node', {
      ready: {
        display: i18n('Node'),
        gracePeriod: 0,
        trigger: sdk.trigger.onceTrigger,
        fn: async () => ({ result: 'failure', message }) as const,
      },
      requires: [],
    })

  const nodeRpc = await readNodeRpc(effects, node)
  if (!nodeRpc) {
    return nodeFailure(
      i18n(
        'The ${node} node is not installed, or is too old to share its network and RPC login. Install or update it, then start it.',
        { node },
      ),
    )
  }
  const network = explorerNetwork(nodeRpc.network)
  if (!network) {
    return nodeFailure(
      i18n('BCH Explorer has no frontend for the ${network} chain.', {
        network: nodeRpc.network,
      }),
    )
  }

  const apiSub = sdk.SubContainer.of(
    effects,
    { imageId: 'backend' },
    sdk.Mounts.of().mountVolume({
      volume: sdk.volumes.main,
      subpath: '/cache',
      mountpoint: cacheMountpoint,
      readonly: false,
    }),
    'api-sub',
  )

  const rpc = await nodeRpcBridge(effects, node, network)
  if (!rpc) {
    console.warn(
      i18n(
        'The selected node is not reachable yet. The explorer will connect once it is installed and running.',
      ),
    )
  }
  const electrum = await electrumBridge(effects)
  if (!electrum) {
    console.warn(
      i18n(
        'Fulcrum BCH is not reachable yet. Address and transaction history will be unavailable until it is.',
      ),
    )
  }

  const rpcHostPort = rpc && hostPort(rpc)
  const electrumHostPort = electrum && hostPort(electrum)

  // Flowee stores only hashed `rpcauth` entries, so the credential for it is
  // the one this package minted and registered.
  const rpcCredentials =
    node === 'flowee'
      ? {
          user: store?.floweeRpcUser ?? '',
          password: store?.floweeRpcPassword ?? '',
        }
      : {
          user: nodeRpc.rpcUser ?? node,
          password: nodeRpc.rpcPassword ?? '',
        }

  // The volume subpath is created with restrictive ownership and the backend
  // runs as a non-root user, so it cannot write `cache/tmp-cache.json` without
  // this. The directory is visible only inside this container.
  const cachePermissions = await apiSub.exec(
    ['install', '-d', '-m0700', '-o1000', '-g1000', cacheMountpoint],
    { user: 'root' },
  )
  const diskCacheEnabled = cachePermissions.exitCode === 0
  // Disk cache permission failures must not block startup.
  if (!diskCacheEnabled) {
    console.warn(
      i18n('Cannot prepare the disk cache. Starting without it.'),
      cachePermissions.stderr.toString().trim(),
    )
  }

  await apiSub.exec(['node', '-e', backendCompatPatch])

  if (node === 'flowee') {
    await apiSub.writeFile(floweeHookPath, floweeRequireHook)
  }

  const dbSub = sdk.SubContainer.of(
    effects,
    { imageId: 'db' },
    sdk.Mounts.of().mountVolume({
      volume: sdk.volumes.db,
      subpath: `/${network}`,
      mountpoint: '/var/lib/mysql',
      readonly: false,
    }),
    'db-sub',
  )

  const webSub = sdk.SubContainer.of(
    effects,
    { imageId: 'frontend' },
    sdk.Mounts.of(),
    'web-sub',
  )
  await webSub.exec(['sh', '-c', nginxRefuseInternalRoutes])

  return sdk.Daemons.of(effects)
    .addDaemon('db', {
      subcontainer: dbSub,
      exec: {
        command: sdk.useEntrypoint(['--bind-address=127.0.0.1']),
        env: {
          MYSQL_DATABASE: 'explorer',
          MYSQL_USER: 'explorer',
          MYSQL_PASSWORD: dbPassword,
          MARIADB_AUTO_UPGRADE: '1',
          MARIADB_RANDOM_ROOT_PASSWORD: '1',
        },
      },
      ready: {
        display: i18n('Database'),
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, dbPort, {
            successMessage: i18n('The database is ready'),
            errorMessage: i18n('The database is starting'),
          }),
      },
      requires: [],
    })
    .addDaemon('api', {
      subcontainer: apiSub,
      exec: {
        // The backend refuses to start when the PID in its file belongs to a
        // running node process, and a crash leaves that file behind.
        command: [
          'sh',
          '-c',
          [
            `rm -f /backend/package/bch-explorer.pid 2>/dev/null`,
            `STALE=$(ss -tlnp 2>/dev/null | grep ":${apiPort} " | sed "s/.*pid=//;s/,.*//")`,
            `if [ -n "$STALE" ]; then echo "[startup] killing stale backend PID $STALE"; kill -9 "$STALE" 2>/dev/null || true; sleep 1; fi`,
            // A NODE_OPTIONS in `env` replaces the image's heap limit.
            ...(node === 'flowee'
              ? [
                  `export NODE_OPTIONS="$NODE_OPTIONS --require ${floweeHookPath}"`,
                ]
              : []),
            `exec ./start.sh`,
          ].join('\n'),
        ],
        env: {
          EXPLORER_BACKEND: 'electrum',
          EXPLORER_NETWORK: network,
          // Read by the address decoder `shims.ts` installs in the backend.
          STARTOS_CASHADDR_PREFIX:
            network === 'mainnet' ? 'bitcoincash' : 'bchtest',
          STARTOS_NODE: node,
          EXPLORER_INDEXING_BLOCKS_AMOUNT: '-1',
          EXPLORER_CACHE_ENABLED: String(diskCacheEnabled),
          // An absent dependency is left absent rather than pointed at an
          // address that cannot answer; the bridge read heals when it returns.
          ...(rpcHostPort && {
            CORE_RPC_HOST: rpcHostPort.host,
            CORE_RPC_PORT: rpcHostPort.port,
          }),
          CORE_RPC_USERNAME: rpcCredentials.user,
          CORE_RPC_PASSWORD: rpcCredentials.password,
          ...(electrumHostPort && {
            ELECTRUM_HOST: electrumHostPort.host,
            ELECTRUM_PORT: electrumHostPort.port,
          }),
          DATABASE_ENABLED: 'true',
          DATABASE_HOST: '127.0.0.1',
          DATABASE_PORT: String(dbPort),
          DATABASE_DATABASE: 'explorer',
          DATABASE_USERNAME: 'explorer',
          DATABASE_PASSWORD: dbPassword,
          STATISTICS_ENABLED: 'true',
          EXPLORER_AUDIT: 'true',
          EXPLORER_GOGGLES_INDEXING: 'true',
        },
      },
      ready: {
        display: i18n('API'),
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, apiPort, {
            successMessage: i18n('The API is ready on ${network}', {
              network,
            }),
            errorMessage: i18n('The API is starting'),
          }),
      },
      requires: ['db'],
    })
    .addDaemon('web', {
      subcontainer: webSub,
      exec: {
        command: sdk.useEntrypoint(),
        env: {
          // The image's entrypoint substitutes these into its nginx config.
          BACKEND_MAINNET_HTTP_HOST: '127.0.0.1',
          BACKEND_MAINNET_HTTP_PORT: String(apiPort),
          FRONTEND_HTTP_PORT: String(webPort),
          // One backend serves one chain, so only the selected one is enabled.
          // `ROOT_NETWORK` pins the UI to it; mainnet is the default route and
          // takes the empty value.
          MAINNET_ENABLED: String(network === 'mainnet'),
          TESTNET4_ENABLED: String(network === 'testnet4'),
          CHIPNET_ENABLED: String(network === 'chipnet'),
          SCALENET_ENABLED: String(network === 'scalenet'),
          SIGNET_ENABLED: 'false',
          ROOT_NETWORK: network === 'mainnet' ? '' : network,
          ITEMS_PER_PAGE: '10',
          KEEP_BLOCKS_AMOUNT: '8',
          NGINX_PROTOCOL: 'http',
          NGINX_HOSTNAME: 'localhost',
          NGINX_PORT: String(apiPort),
          MIN_BLOCK_SIZE_UNITS: '32000000',
          MEMPOOL_BLOCKS_AMOUNT: '1',
          BASE_MODULE: 'explorer',
          WEBSITE_URL: 'https://bchexplorer.cash',
          MINING_DASHBOARD: 'true',
          AUDIT: 'true',
          MAINNET_BLOCK_AUDIT_START_HEIGHT: '951500',
          TESTNET_BLOCK_AUDIT_START_HEIGHT: '0',
          TESTNET4_BLOCK_AUDIT_START_HEIGHT: '0',
          SIGNET_BLOCK_AUDIT_START_HEIGHT: '0',
          MAINNET_TX_FIRST_SEEN_START_HEIGHT: '951500',
          TESTNET_TX_FIRST_SEEN_START_HEIGHT: '0',
          TESTNET4_TX_FIRST_SEEN_START_HEIGHT: '0',
          SIGNET_TX_FIRST_SEEN_START_HEIGHT: '0',
          REGTEST_TX_FIRST_SEEN_START_HEIGHT: '0',
          SERVICES_API: 'https://bchexplorer.cash/api/v1/services',
          HISTORICAL_PRICE: 'true',
          ADDITIONAL_CURRENCIES: 'false',
          STRATUM_ENABLED: 'false',
        },
      },
      ready: {
        display: i18n('Web UI'),
        fn: () =>
          sdk.healthCheck.checkPortListening(effects, webPort, {
            successMessage: i18n('The web interface is ready on ${network}', {
              network,
            }),
            errorMessage: i18n('The web interface is starting'),
          }),
      },
      requires: ['api'],
    })
    .addHealthCheck('node', {
      ready: {
        display: i18n('Node'),
        gracePeriod: 60_000,
        trigger: sdk.trigger.cooldownTrigger(15_000),
        // The backend opens its port and retries forever when the node is stopped or
        // refuses its login. It answers this route once it has read the tip.
        fn: (signal) =>
          sdk.healthCheck.checkWebUrl(
            effects,
            `http://127.0.0.1:${apiPort}/api/v1/blocks/tip/height`,
            {
              accept: (response) => response.ok,
              signal,
              successMessage: i18n('The explorer reads blocks from the node'),
              errorMessage: i18n(
                'The explorer gets no blocks from the node. Check that the node is running. If its login was removed on Flowee, run Select Node Backend again.',
              ),
            },
          ),
      },
      requires: ['api'],
    })
})
