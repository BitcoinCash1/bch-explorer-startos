export const DEFAULT_LANG = 'en_US'

const dict = {
  // main.ts
  'Starting BCH Explorer': 0,
  'The ${node} node is not installed, or is too old to share its network and RPC login. Install or update it, then start it.': 1,
  'BCH Explorer has no frontend for the ${network} chain.': 2,
  'The selected node is not reachable yet. The explorer will connect once it is installed and running.': 3,
  'Fulcrum BCH is not reachable yet. Address and transaction history will be unavailable until it is.': 4,
  'Cannot prepare the disk cache. Starting without it.': 38,
  Database: 5,
  'The database is ready': 6,
  'The database is starting': 7,
  API: 8,
  'The API is ready on ${network}': 10,
  'The API is starting': 11,
  'Web UI': 12,
  'The web interface is ready on ${network}': 13,
  'The web interface is starting': 14,

  // interfaces.ts
  'Browse Bitcoin Cash blocks, transactions, addresses and the mempool': 15,

  // actions/selectNode.ts
  'Select Node Backend': 16,
  'Choose which Bitcoin Cash node the explorer reads chain data from.': 17,
  'The explorer restarts. It indexes again only if the new node is on another chain, which takes a while.': 18,
  'Node Backend': 19,
  'Choose the node you have installed. The explorer then raises a task on it:\n- Bitcoin Cash Node: turn pruning off and the transaction index on\n- Bitcoin Cash Daemon: turn pruning off and the transaction index on\n- Flowee the Hub: register the login the explorer uses\n- Knuth: turn JSON-RPC and the full database mode on': 20,
  'Bitcoin Cash Node': 21,
  'Bitcoin Cash Daemon': 22,
  'Flowee the Hub': 23,
  Knuth: 36,
  'Flowee needs an RPC credential registered for BCH Explorer to log in with': 27,

  // init/taskSelectNode.ts
  'Choose which Bitcoin Cash node the explorer reads from': 24,

  // dependencies.ts
  'BCH Explorer looks up arbitrary transactions, which needs an unpruned node and the full transaction index': 26,
  'BCH Explorer reads the chain from Knuth over JSON-RPC, which needs JSON-RPC enabled and the full database mode': 37,

  // actions/repairMariaDb.ts
  'Repair MariaDB': 28,
  'Delete the MariaDB transaction-coordinator log (tc.log). Use this when the Database health check reports a crash after an unclean shutdown or a full disk (Bad magic header in tc log). Indexed explorer data is kept.': 29,
  'Use this only if MariaDB is crash-looping on tc.log, and start the explorer again afterwards. A StartOS Rebuild does not remove that file.': 30,
  Maintenance: 31,
  'MariaDB repaired': 32,
  'No tc.log was present. Nothing was changed.': 33,
  'Removed ${count} tc.log file(s). MariaDB recreates a clean log when the explorer next starts. Indexed data was not deleted.': 34,
  Node: 35,
  'The explorer reads blocks from the node': 39,
  'The explorer gets no blocks from the node. Check that the node is running. If its login was removed on Flowee, run Select Node Backend again.': 40,
  'Nothing to repair': 41,
} as const

/**
 * Plumbing. DO NOT EDIT.
 */
export type I18nKey = keyof typeof dict
export type LangDict = Record<(typeof dict)[I18nKey], string>
export default dict
