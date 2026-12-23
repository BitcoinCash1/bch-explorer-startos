import { T } from '@start9labs/start-sdk'
import { autoconfig as bchdAutoconfig } from 'bitcoin-cash-daemon-startos/startos/actions/config/autoconfig'
import { autoconfig as bchnAutoconfig } from 'bitcoin-cash-node-startos/startos/actions/config/autoconfig'
import { autoconfig as knuthAutoconfig } from 'knuth-bch-startos/startos/actions/config/autoconfig'
import { storeJson } from './fileModels/store.json'
import { i18n } from './i18n'
import {
  bchdDescription,
  bchnDescription,
  floweeDescription,
  fulcrumDescription,
  knuthDescription,
} from './manifest/i18n'
import { sdk } from './sdk'
import { INDEXER_ID, NodeId } from './utils'

const selected = async (effects: T.Effects, node: NodeId) =>
  ((await storeJson.read((s) => s.nodePackageId).const(effects)) ??
    'bitcoincashd') === node

const confirmed = async (effects: T.Effects) =>
  !!(await storeJson.read((s) => s.nodeConfirmed).const(effects))

const bitcoincashd = sdk.Dependency.optional('bitcoincashd', {
  description: bchnDescription,
  metadata: {
    title: 'Bitcoin Cash Node',
    icon: 'https://raw.githubusercontent.com/Start9-Community/bitcoin-cash-node-startos/master/icon.png',
  },
  versionRange: '>=29.0.0:17',
  kind: 'running',
  healthChecks: ['primary', 'sync-progress'],
  enabled: async ({ effects }) => selected(effects, 'bitcoincashd'),
}).withInit(async (effects) => {
  if (!(await confirmed(effects))) return
  // BCHN writes `prune` only when it is above 0, so `prune: 0` in `accept`
  // could never match. It turns txindex off whenever it prunes, so
  // `txindex: true` alone proves an unpruned node.
  await sdk.action.createTask(
    effects,
    'bitcoincashd',
    bchnAutoconfig,
    'critical',
    {
      input: {
        kind: 'partial',
        accept: [{ txindex: true }],
        set: { prune: 0, txindex: true },
      },
      when: { condition: 'input-not-matches', once: false },
      reason: i18n(
        'BCH Explorer looks up arbitrary transactions, which needs an unpruned node and the full transaction index',
      ),
    },
  )
})

const bchd = sdk.Dependency.optional('bchd', {
  description: bchdDescription,
  metadata: {
    title: 'Bitcoin Cash Daemon',
    icon: 'https://raw.githubusercontent.com/Start9-Community/bitcoin-cash-daemon-startos/master/icon.png',
  },
  versionRange: '>=0.22.2:8',
  kind: 'running',
  // BCHD serves RPC over its own TLS, which the explorer backend cannot
  // speak, so it is dialed through BCHD's plaintext proxy daemon.
  healthChecks: ['primary', 'sync-progress', 'rpc-plaintext'],
  enabled: async ({ effects }) => selected(effects, 'bchd'),
}).withInit(async (effects) => {
  if (!(await confirmed(effects))) return
  await sdk.action.createTask(effects, 'bchd', bchdAutoconfig, 'critical', {
    input: {
      kind: 'partial',
      accept: [{ txindex: true, prune: 0 }],
      set: { txindex: true, prune: 0 },
    },
    when: { condition: 'input-not-matches', once: false },
    reason: i18n(
      'BCH Explorer looks up arbitrary transactions, which needs an unpruned node and the full transaction index',
    ),
  })
})

// Flowee's credential task is raised by Select Node Backend instead: Flowee
// keeps only a hash and reports no current input, so `input-not-matches` here
// would re-raise it on every init.
const flowee = sdk.Dependency.optional('flowee', {
  description: floweeDescription,
  metadata: {
    title: 'Flowee the Hub',
    icon: 'https://raw.githubusercontent.com/Start9-Community/flowee-the-hub-startos/master/icon.png',
  },
  versionRange: '>=2026.5.2:19',
  kind: 'running',
  healthChecks: ['primary', 'sync-progress'],
  enabled: async ({ effects }) => selected(effects, 'flowee'),
})

const knuth = sdk.Dependency.optional('knuth-bch', {
  description: knuthDescription,
  metadata: {
    title: 'Knuth',
    icon: 'https://raw.githubusercontent.com/Start9-Community/knuth-bch-startos/master/icon.svg',
  },
  versionRange: '>=1.10.0:1',
  kind: 'running',
  healthChecks: ['primary', 'sync-progress'],
  enabled: async ({ effects }) => selected(effects, 'knuth-bch'),
}).withInit(async (effects) => {
  if (!(await confirmed(effects))) return
  // Knuth serves JSON-RPC only when it is enabled, and only the full database
  // mode keeps the transaction data the explorer looks up.
  await sdk.action.createTask(
    effects,
    'knuth-bch',
    knuthAutoconfig,
    'critical',
    {
      input: {
        kind: 'partial',
        accept: [{ databaseMode: 'full', rpcEnabled: true }],
        set: { databaseMode: 'full', rpcEnabled: true },
      },
      when: { condition: 'input-not-matches', once: false },
      reason: i18n(
        'BCH Explorer reads the chain from Knuth over JSON-RPC, which needs JSON-RPC enabled and the full database mode',
      ),
    },
  )
})

const fulcrumBch = sdk.Dependency.required(INDEXER_ID, {
  description: fulcrumDescription,
  metadata: {
    title: 'Fulcrum BCH',
    icon: 'https://raw.githubusercontent.com/Start9-Community/fulcrum-bch-startos/master/icon.png',
  },
  versionRange: '>=2.1.1:17',
  kind: 'running',
  healthChecks: ['primary', 'sync-progress'],
})

export const dependencies = sdk.Dependencies.of()
  .addDependency(bitcoincashd)
  .addDependency(bchd)
  .addDependency(flowee)
  .addDependency(knuth)
  .addDependency(fulcrumBch)
