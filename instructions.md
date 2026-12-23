# BCH Explorer

## Documentation

- [bitcoin-cash-explorer](https://gitlab.melroy.org/bitcoincash/bitcoin-cash-explorer) — the upstream project this package runs.
- [Mempool documentation](https://mempool.space/docs) — the explorer bitcoin-cash-explorer is forked from. Its guides to the interface, the API and the mempool views apply here.

## What you get on StartOS

- A **web interface** for browsing Bitcoin Cash blocks, transactions and addresses, with search.
- A **live mempool dashboard** — unconfirmed transactions, the fee histogram and projected blocks.
- **Address history and balances**, served by Fulcrum BCH's index.
- A **mining dashboard** with pool statistics and block audits.
- All of it answered by your own node, so no third party learns what you look up.

## Getting set up

BCH Explorer reads from two other services, and both must be installed and fully
synced before it is usable.

1. Install and sync a Bitcoin Cash node — **Bitcoin Cash Node**, **Bitcoin Cash Daemon**, **Flowee the Hub** or **Knuth**.
2. Install and sync **Fulcrum BCH**.
3. Run **Select Node Backend** and choose the node you installed. BCH Explorer asks for this before it will start.
4. Answer the task that then appears on the node you chose. Bitcoin Cash Node and Bitcoin Cash Daemon are asked to turn pruning off and transaction indexing on; Flowee is asked to register a login for the explorer; Knuth is asked to turn on JSON-RPC and the full database mode. Each opens pre-filled — confirm it.
5. Start BCH Explorer and open its **Web UI** from the Dashboard tab.

The explorer follows whichever chain your node is on. If you later switch the
node to another chain, BCH Explorer restarts onto it and builds a separate
database for it — your mainnet index is not thrown away.

## Using BCH Explorer

### Web interface

The Web UI opens on the block list, newest first. Blocks, transactions and
addresses are all reachable from the search bar. There is no login: anyone who
can reach the interface can browse it, so use the interface controls to decide
where it is exposed.

Until your node and Fulcrum BCH have finished syncing, pages load slowly or come
back empty. Indexing of historical statistics continues in the background after
that and can run for several hours; the dashboard fills in as it goes.

### Select Node Backend

Changes which node the explorer reads from. Choosing a different one restarts the
explorer, and you will be asked to answer that node's setup task afterwards. The
index is kept per chain, so the explorer indexes again only if the new node is on
another chain.

### Repair MariaDB

If the **Database** health check stays on starting or reports a crash, and the
logs say `Bad magic header in tc log` / `Can't init tc log`, MariaDB's
transaction-coordinator log was left corrupt by an unclean shutdown or a full
disk. StartOS **Rebuild** remakes the container but leaves that file on the
database volume, so it will not fix this.

Stop the explorer, then run **Actions → Repair MariaDB**. It deletes `tc.log`
for every network on the database volume. Indexed chain data is not deleted.
Start the explorer again; MariaDB recreates a clean `tc.log` on that start.

## Limitations

- **The first start on each chain needs outbound clearnet.** The explorer
  downloads its list of mining pools from GitHub once per chain, and again after
  a restore. Until it has the list, the **API** health check stays on starting.
  If your server has no clearnet route, open BCH Explorer's **Actions** tab and
  use **Set Outbound Gateway** under the StartOS heading. Later starts work
  without it.
- **Pool logos are served from this package.** Unnamed chipnet miners still
  show the Unknown icon because they have no known coinbase tag. The **BCH/USD
  price chart** still needs outbound clearnet: open BCH Explorer's **Actions**
  tab and use **Set Outbound Gateway** under the StartOS heading, choosing your
  clearnet gateway.
- **With Flowee, transaction searches use Fulcrum BCH.** If Fulcrum BCH is
  stopped or still syncing, a search by transaction ID may fail or show a
  recent transaction without its confirmation details. The explorer can still
  read transactions from a known block directly from Flowee. Blocks indexed
  with a placeholder coinbase before version 3.22.0:1 keep a reward of 0 and an
  Unknown miner until that chain's index is rebuilt, as a fresh install does.
- **A node on regtest or testnet3 will not work.** The explorer has no interface
  for these chains and shows a failing **Node** health check instead of starting.
- **There is no Lightning section.** Bitcoin Cash has no Lightning Network, so
  the Lightning explorer in upstream Mempool does not apply.
