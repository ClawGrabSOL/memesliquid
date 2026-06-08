# MEMELIQUID

**Memecoin perpetual futures on Solana.**

Long or short any memecoin, on-chain. Cross-margin, terminal-style trading interface.

## Listed Markets

| Pair          | Ticker  | CA |
|---------------|---------|----|
| BOUNTY-PERP   | $BOUNTY | `DeoB3dq3HTzbPESDVszGoDzmz78ETypsnBrrUhmGpump` |
| FIN-PERP      | $FIN    | `87UGfmKKFjvWRCpFRgpKtRdrj1gVwkqebdxLnAAPpump` |
| AAIF-PERP     | $AAIF   | `Ffu9hjFd7creN7frvsecGiEHZWH9og8JGjGeHQbxpump` |
| LIFE-PERP     | $LIFE   | `J8cXU1EFi1SCTJ9XYpBnjqQ7nVLETNLFaRaHCP3RLiFE` |

All markets are **fresh** — no volume, no open interest yet.

## Pages

- `index.html` — landing page (logo, coin row, Start Trading / Connect Wallet, Risk Disclosure modal)
- `app.html` — full trading terminal (sidebar markets, candle area, OI bar, LONG/SHORT panel, trade history)

## Run locally

```bash
python -m http.server 8080
# visit http://localhost:8080
```

Pure static — no build step.
