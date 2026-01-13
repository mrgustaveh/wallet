#### Where to start

- please start **here <[https://github.com/mrgustaveh/wallet-backend](https://github.com/mrgustaveh/wallet-backend)>** **the API**, and follow the instructions in the **README** on how to run it
- then come back to the app with the **ngrok URL** and paste it in `/helpers/stacqapi/config.ts`

```ts
//  /helpers/stacqapi/config.ts
// please include a trailing slash in your ngrok URL
export const BASE_URL = "< your-ngrok-url >/";
```

#### Clone repo

```bash
# SSH
git clone git@github.com:mrgustaveh/wallet.git

# HTTPS
git clone https://github.com/mrgustaveh/wallet.git
```

#### Dependencies

```bash
npm install
```

#### Environment variables

- please rename `.env.example` to `.env`: they are real test-values I used in the app

#### Development build

- dowload the development build [https://expo.dev/accounts/dangerpowers/projects/stacq/builds/be6db76c-c52a-4a3c-866d-ec96f4026415](https://expo.dev/accounts/dangerpowers/projects/stacq/builds/be6db76c-c52a-4a3c-866d-ec96f4026415)

```bash
# then start a dev client server (for hot-reloading)
npm run start:dev-client
```

```bash
sncast --account stacqsepolia \
  invoke \
  --contract-address 0x074cc59c5bc8aca8a901d4db56033d5521b40170ccdf7acfa0d01b4da940a440 \
  --function distribute \
  --calldata 0xcb26939cc02bb5f6c1d5471f87b09f71a41d43871a35bec48d29b72cbed74d 38470000000000000000 0 \
  --url https://rpc.starknet-testnet.lava.build/rpc/v0_8
```

- `TODO:` Replace strk with usdc in prod
- `TODO:` Use 6 token decimals instead of 18
