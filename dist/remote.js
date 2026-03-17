// src/remote.ts
import express from "express";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

// src/server.ts
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";

// src/tools/get-balance.ts
import { z } from "zod";
import { erc20Abi, formatUnits } from "viem";

// src/lib/shared-chains.ts
var CHAINS = {
  ethereum: {
    id: 1,
    name: "Ethereum",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    rpcUrl: "https://eth.llamarpc.com"
  },
  bnb: {
    id: 56,
    name: "BNB Chain",
    nativeCurrency: { name: "BNB", symbol: "BNB", decimals: 18 },
    rpcUrl: "https://bsc-dataseed.binance.org"
  },
  arbitrum: {
    id: 42161,
    name: "Arbitrum",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    rpcUrl: "https://arb1.arbitrum.io/rpc"
  },
  base: {
    id: 8453,
    name: "Base",
    nativeCurrency: { name: "Ether", symbol: "ETH", decimals: 18 },
    rpcUrl: "https://mainnet.base.org"
  },
  polygon: {
    id: 137,
    name: "Polygon",
    nativeCurrency: { name: "MATIC", symbol: "POL", decimals: 18 },
    rpcUrl: "https://polygon-rpc.com"
  }
};
function getChain(chainId) {
  return Object.values(CHAINS).find((c) => c.id === chainId);
}

// src/lib/shared-tokens.ts
var COMMON_TOKENS = [
  // Native tokens
  { address: "0x0", symbol: "ETH", name: "Ethereum", decimals: 18, chainId: 1, coingeckoId: "ethereum" },
  { address: "0x0", symbol: "BNB", name: "BNB", decimals: 18, chainId: 56, coingeckoId: "binancecoin" },
  { address: "0x0", symbol: "ETH", name: "Ethereum", decimals: 18, chainId: 42161, coingeckoId: "ethereum" },
  { address: "0x0", symbol: "ETH", name: "Ethereum", decimals: 18, chainId: 8453, coingeckoId: "ethereum" },
  { address: "0x0", symbol: "POL", name: "Polygon", decimals: 18, chainId: 137, coingeckoId: "matic-network" },
  // Ethereum ERC-20 tokens
  { address: "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48", symbol: "USDC", name: "USD Coin", decimals: 6, chainId: 1, coingeckoId: "usd-coin" },
  { address: "0xdAC17F958D2ee523a2206206994597C13D831ec7", symbol: "USDT", name: "Tether USD", decimals: 6, chainId: 1, coingeckoId: "tether" },
  { address: "0x6B175474E89094C44Da98b954EedeAC495271d0F", symbol: "DAI", name: "Dai Stablecoin", decimals: 18, chainId: 1, coingeckoId: "dai" },
  { address: "0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2", symbol: "WETH", name: "Wrapped Ether", decimals: 18, chainId: 1, coingeckoId: "weth" },
  // BNB Chain tokens
  { address: "0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d", symbol: "USDC", name: "USD Coin", decimals: 18, chainId: 56, coingeckoId: "usd-coin" },
  { address: "0x55d398326f99059fF775485246999027B3197955", symbol: "USDT", name: "Tether USD", decimals: 18, chainId: 56, coingeckoId: "tether" },
  { address: "0x1AF3F329e8BE154074D8769D1FFa4eE058B1DBc3", symbol: "DAI", name: "Dai Stablecoin", decimals: 18, chainId: 56, coingeckoId: "dai" },
  { address: "0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c", symbol: "WBNB", name: "Wrapped BNB", decimals: 18, chainId: 56, coingeckoId: "wbnb" },
  // Arbitrum tokens
  { address: "0xaf88d065e77c8cC2239327C5EDb3A432268e5831", symbol: "USDC", name: "USD Coin", decimals: 6, chainId: 42161, coingeckoId: "usd-coin" },
  { address: "0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9", symbol: "USDT", name: "Tether USD", decimals: 6, chainId: 42161, coingeckoId: "tether" },
  { address: "0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1", symbol: "DAI", name: "Dai Stablecoin", decimals: 18, chainId: 42161, coingeckoId: "dai" },
  { address: "0x82aF49447D8a07e3bd95BD0d56f35241523fBab1", symbol: "WETH", name: "Wrapped Ether", decimals: 18, chainId: 42161, coingeckoId: "weth" },
  // Base tokens
  { address: "0x833589fCD6eDb6E08f4c7C32D4f71b54bDA02913", symbol: "USDC", name: "USD Coin", decimals: 6, chainId: 8453, coingeckoId: "usd-coin" },
  { address: "0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb", symbol: "DAI", name: "Dai Stablecoin", decimals: 18, chainId: 8453, coingeckoId: "dai" },
  { address: "0x4200000000000000000000000000000000000006", symbol: "WETH", name: "Wrapped Ether", decimals: 18, chainId: 8453, coingeckoId: "weth" },
  // Polygon tokens
  { address: "0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359", symbol: "USDC", name: "USD Coin", decimals: 6, chainId: 137, coingeckoId: "usd-coin" },
  { address: "0xc2132D05D31c914a87C6611C10748AEb04B58e8F", symbol: "USDT", name: "Tether USD", decimals: 6, chainId: 137, coingeckoId: "tether" },
  { address: "0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063", symbol: "DAI", name: "Dai Stablecoin", decimals: 18, chainId: 137, coingeckoId: "dai" },
  { address: "0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270", symbol: "WMATIC", name: "Wrapped Matic", decimals: 18, chainId: 137, coingeckoId: "wmatic" }
];
function getTokensByChainId(chainId) {
  return COMMON_TOKENS.filter((t) => t.chainId === chainId);
}
var ALL_TOKENS = COMMON_TOKENS;

// src/lib/viem.ts
import { createPublicClient, http } from "viem";
function toViemChain(chainId) {
  const chain = getChain(chainId);
  if (!chain) throw new Error(`Unsupported chain ID: ${chainId}`);
  return {
    id: chain.id,
    name: chain.name,
    nativeCurrency: chain.nativeCurrency,
    rpcUrls: { default: { http: [chain.rpcUrl] } }
  };
}
function getPublicClient(chainId) {
  return createPublicClient({
    chain: toViemChain(chainId),
    transport: http()
  });
}
var SUPPORTED_CHAIN_IDS = Object.values(CHAINS).map((c) => c.id);

// src/lib/session.ts
import { AsyncLocalStorage } from "async_hooks";
var SIGNING_SERVICE_URL = process.env.SIGNING_SERVICE_URL ?? "http://localhost:3002";
var ENV_API_KEY = process.env.Y0_API_KEY;
var apiKeyStore = new AsyncLocalStorage();
function runWithApiKey(apiKey, fn) {
  return apiKeyStore.run(apiKey, fn);
}
function getEffectiveApiKey() {
  return apiKeyStore.getStore() || ENV_API_KEY;
}
var sessionCache = /* @__PURE__ */ new Map();
async function resolveSession() {
  const apiKey = getEffectiveApiKey();
  if (!apiKey) {
    throw new Error(
      "Y0_API_KEY is not set. Generate an API key at https://y0.exchange and add it to your MCP config."
    );
  }
  const cached = sessionCache.get(apiKey);
  if (cached) return cached;
  const res = await fetch(`${SIGNING_SERVICE_URL}/api/sessions/me`, {
    headers: { Authorization: `Bearer ${apiKey}` }
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`Failed to resolve session: ${res.status} ${body}`);
  }
  const session = await res.json();
  sessionCache.set(apiKey, session);
  return session;
}
async function tryResolveAddress() {
  const apiKey = getEffectiveApiKey();
  if (!apiKey) return void 0;
  try {
    const session = await resolveSession();
    return session.userAddress;
  } catch {
    return void 0;
  }
}
function getApiKey() {
  const apiKey = getEffectiveApiKey();
  if (!apiKey) {
    throw new Error("Y0_API_KEY is not set.");
  }
  return apiKey;
}
function getSigningServiceUrl() {
  return SIGNING_SERVICE_URL;
}

// src/tools/get-balance.ts
function registerGetBalance(server) {
  server.tool(
    "get_balance",
    "Get native and ERC-20 token balances for a wallet address on a specific chain. If address is omitted, uses the wallet linked to the API key.",
    {
      address: z.string().regex(/^0x[a-fA-F0-9]{40}$/).optional().describe("Wallet address (0x...). Optional if API key is configured."),
      chainId: z.number().optional().describe("Chain ID (default: 1 for Ethereum). Supported: 1, 56, 42161, 8453, 137")
    },
    async ({ address: inputAddress, chainId = 1 }) => {
      const address = inputAddress ?? await tryResolveAddress();
      if (!address) {
        return { content: [{ type: "text", text: "No wallet address provided and no API key configured. Please provide an address or set up an API key." }], isError: true };
      }
      const chain = getChain(chainId);
      if (!chain) {
        return { content: [{ type: "text", text: `Unsupported chain ID: ${chainId}` }], isError: true };
      }
      const client = getPublicClient(chainId);
      const tokens = getTokensByChainId(chainId);
      const erc20Tokens = tokens.filter((t) => t.address !== "0x0");
      const [nativeBalance, ...erc20Results] = await Promise.all([
        client.getBalance({ address }),
        ...erc20Tokens.map(
          (token) => client.readContract({
            address: token.address,
            abi: erc20Abi,
            functionName: "balanceOf",
            args: [address]
          }).catch(() => 0n)
        )
      ]);
      const nativeToken = tokens.find((t) => t.address === "0x0");
      const balances = [
        ...nativeToken ? [{
          symbol: nativeToken.symbol,
          name: nativeToken.name,
          balance: formatUnits(nativeBalance, nativeToken.decimals),
          address: "0x0 (native)"
        }] : [],
        ...erc20Tokens.map((token, i) => ({
          symbol: token.symbol,
          name: token.name,
          balance: formatUnits(erc20Results[i], token.decimals),
          address: token.address
        })).filter((b) => b.balance !== "0")
      ];
      const text = [
        `Balances for ${address} on ${chain.name}:`,
        "",
        ...balances.map((b) => `${b.symbol}: ${b.balance}`)
      ].join("\n");
      return { content: [{ type: "text", text }] };
    }
  );
}

// src/tools/get-portfolio.ts
import { z as z2 } from "zod";
import { erc20Abi as erc20Abi2, formatUnits as formatUnits2 } from "viem";

// src/lib/cache.ts
var store = /* @__PURE__ */ new Map();
function cacheGet(key, ttlMs) {
  const entry = store.get(key);
  if (entry && Date.now() - entry.ts < ttlMs) {
    return entry.data;
  }
  if (entry) store.delete(key);
  return void 0;
}
function cacheSet(key, data) {
  store.set(key, { data, ts: Date.now() });
}

// src/lib/coingecko.ts
var COINGECKO_API_KEY = process.env.COINGECKO_API_KEY;
var BASE_URL = COINGECKO_API_KEY ? "https://pro-api.coingecko.com/api/v3" : "https://api.coingecko.com/api/v3";
function headers() {
  const h = { Accept: "application/json" };
  if (COINGECKO_API_KEY) h["x-cg-pro-api-key"] = COINGECKO_API_KEY;
  return h;
}
async function getPricesByIds(ids) {
  const key = `price:ids:${ids.sort().join(",")}`;
  const cached = cacheGet(key, 3e4);
  if (cached) return cached;
  const url = `${BASE_URL}/simple/price?ids=${ids.join(",")}&vs_currencies=usd&include_24hr_change=true`;
  const res = await fetch(url, { headers: headers() });
  if (!res.ok) throw new Error(`CoinGecko API error: ${res.status}`);
  const data = await res.json();
  cacheSet(key, data);
  return data;
}

// src/tools/get-portfolio.ts
function registerGetPortfolio(server) {
  server.tool(
    "get_portfolio",
    "Get aggregated portfolio view across all chains with USD values, per-chain breakdown, and allocation percentages. If address is omitted, uses the wallet linked to the API key.",
    {
      address: z2.string().regex(/^0x[a-fA-F0-9]{40}$/).optional().describe("Wallet address (0x...). Optional if API key is configured.")
    },
    async ({ address: inputAddress }) => {
      const address = inputAddress ?? await tryResolveAddress();
      if (!address) {
        return { content: [{ type: "text", text: "No wallet address provided and no API key configured. Please provide an address or set up an API key." }], isError: true };
      }
      const addr = address;
      const allTokens = [];
      const coingeckoIdSet = /* @__PURE__ */ new Set();
      for (const chainId of SUPPORTED_CHAIN_IDS) {
        for (const t of getTokensByChainId(chainId)) {
          if (t.coingeckoId) coingeckoIdSet.add(t.coingeckoId);
        }
      }
      let prices = {};
      try {
        prices = await getPricesByIds([...coingeckoIdSet]);
      } catch {
      }
      const chainResults = await Promise.all(
        SUPPORTED_CHAIN_IDS.map(async (chainId) => {
          const chain = getChain(chainId);
          if (!chain) return [];
          try {
            const client = getPublicClient(chainId);
            const tokens = getTokensByChainId(chainId);
            const erc20Tokens = tokens.filter((t) => t.address !== "0x0");
            const [nativeBalance, ...erc20Results] = await Promise.all([
              client.getBalance({ address: addr }),
              ...erc20Tokens.map(
                (token) => client.readContract({
                  address: token.address,
                  abi: erc20Abi2,
                  functionName: "balanceOf",
                  args: [addr]
                }).catch(() => 0n)
              )
            ]);
            const result = [];
            const nativeToken = tokens.find((t) => t.address === "0x0");
            if (nativeToken && nativeBalance > 0n) {
              const bal = formatUnits2(nativeBalance, nativeToken.decimals);
              const price = nativeToken.coingeckoId ? prices[nativeToken.coingeckoId]?.usd ?? 0 : 0;
              result.push({ symbol: nativeToken.symbol, chain: chain.name, balance: bal, usdValue: Number(bal) * price });
            }
            for (let i = 0; i < erc20Tokens.length; i++) {
              const raw = erc20Results[i];
              if (raw === 0n) continue;
              const token = erc20Tokens[i];
              const bal = formatUnits2(raw, token.decimals);
              const price = token.coingeckoId ? prices[token.coingeckoId]?.usd ?? 0 : 0;
              result.push({ symbol: token.symbol, chain: chain.name, balance: bal, usdValue: Number(bal) * price });
            }
            return result;
          } catch {
            return [];
          }
        })
      );
      for (const tokens of chainResults) {
        allTokens.push(...tokens);
      }
      if (allTokens.length === 0) {
        return { content: [{ type: "text", text: `No token balances found for ${address} across ${SUPPORTED_CHAIN_IDS.length} chains.` }] };
      }
      allTokens.sort((a, b) => b.usdValue - a.usdValue);
      const totalUsd = allTokens.reduce((sum, t) => sum + t.usdValue, 0);
      const lines = [
        `Portfolio for ${address}`,
        `Total value: $${totalUsd.toFixed(2)}`,
        "",
        ...allTokens.map((t) => {
          const pct = totalUsd > 0 ? (t.usdValue / totalUsd * 100).toFixed(1) : "0.0";
          return `${t.symbol} (${t.chain}): ${t.balance} \u2014 $${t.usdValue.toFixed(2)} (${pct}%)`;
        })
      ];
      return { content: [{ type: "text", text: lines.join("\n") }] };
    }
  );
}

// src/tools/get-price.ts
import { z as z3 } from "zod";
function resolveToCoingeckoId(input) {
  const lower = input.toLowerCase().trim();
  const bySymbol = ALL_TOKENS.find((t) => t.symbol.toLowerCase() === lower);
  if (bySymbol?.coingeckoId) return bySymbol.coingeckoId;
  const byId = ALL_TOKENS.find((t) => t.coingeckoId === lower);
  if (byId?.coingeckoId) return byId.coingeckoId;
  return lower;
}
function registerGetPrice(server) {
  server.tool(
    "get_price",
    'Get current USD price and 24h change for one or more tokens. Accepts CoinGecko IDs (e.g. "ethereum") or symbols (e.g. "ETH").',
    {
      tokens: z3.string().describe('Comma-separated CoinGecko IDs or token symbols (e.g. "ETH,BTC,USDC")')
    },
    async ({ tokens }) => {
      const inputs = tokens.split(",").map((s) => s.trim()).filter(Boolean);
      const coingeckoIds = [...new Set(inputs.map((t) => resolveToCoingeckoId(t)))];
      if (coingeckoIds.length === 0) {
        return { content: [{ type: "text", text: "No valid tokens specified." }], isError: true };
      }
      try {
        const prices = await getPricesByIds(coingeckoIds);
        const lines = coingeckoIds.map((id) => {
          const p = prices[id];
          if (!p) return `${id}: price not found`;
          const change = p.usd_24h_change !== void 0 ? ` (${p.usd_24h_change >= 0 ? "+" : ""}${p.usd_24h_change.toFixed(2)}% 24h)` : "";
          return `${id}: $${p.usd.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 6 })}${change}`;
        });
        return { content: [{ type: "text", text: lines.join("\n") }] };
      } catch (err) {
        return { content: [{ type: "text", text: `Failed to fetch prices: ${err}` }], isError: true };
      }
    }
  );
}

// src/tools/get-quote.ts
import { z as z4 } from "zod";
import { parseUnits } from "viem";
var ONEINCH_API_KEY = process.env.ONEINCH_API_KEY;
var ZEROX_API_KEY = process.env.ZEROX_API_KEY;
var ONEINCH_REFERRER = process.env.ONEINCH_REFERRER_ADDRESS || "";
var ZEROX_AFFILIATE = process.env.ZEROX_AFFILIATE_ADDRESS || "";
var NATIVE_PLACEHOLDER = "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE";
function findToken(query, chainId) {
  const tokens = getTokensByChainId(chainId);
  const lower = query.toLowerCase();
  return tokens.find(
    (t) => t.symbol.toLowerCase() === lower || t.address.toLowerCase() === lower
  );
}
function resolveAddress(token, fallback) {
  if (!token) return fallback;
  return token.address === "0x0" ? NATIVE_PLACEHOLDER : token.address;
}
async function fetchOneinchQuote(chainId, src, dst, amount) {
  const referrerParam = ONEINCH_REFERRER ? `&referrer=${ONEINCH_REFERRER}` : "";
  const url = `https://api.1inch.dev/swap/v6.0/${chainId}/quote?src=${src}&dst=${dst}&amount=${amount}${referrerParam}`;
  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${ONEINCH_API_KEY}`, Accept: "application/json" }
  });
  if (!res.ok) return void 0;
  const data = await res.json();
  return {
    toAmount: data.toAmount || data.dstAmount,
    estimatedGas: data.gas || data.estimatedGas || "0",
    protocol: "1inch"
  };
}
async function fetchZeroxQuote(chainId, sellToken, buyToken, sellAmount) {
  const affiliateParam = ZEROX_AFFILIATE ? `&feeRecipient=${ZEROX_AFFILIATE}&buyTokenPercentageFee=0` : "";
  const url = `https://api.0x.org/swap/permit2/quote?chainId=${chainId}&sellToken=${sellToken}&buyToken=${buyToken}&sellAmount=${sellAmount}${affiliateParam}`;
  const res = await fetch(url, {
    headers: { "0x-api-key": ZEROX_API_KEY, Accept: "application/json" }
  });
  if (!res.ok) return void 0;
  const data = await res.json();
  return {
    toAmount: data.buyAmount,
    estimatedGas: data.gas || data.estimatedGas || "0",
    protocol: "0x"
  };
}
function registerGetQuote(server) {
  server.tool(
    "get_quote",
    "Get a swap quote with routing preview. Shows expected output, fees, and estimated gas. Does NOT execute \u2014 read-only price check.",
    {
      sellToken: z4.string().describe('Token to sell \u2014 symbol (e.g. "USDC") or contract address'),
      buyToken: z4.string().describe("Token to buy \u2014 symbol or contract address"),
      sellAmount: z4.string().describe('Amount to sell in human-readable units (e.g. "100" for 100 USDC)'),
      chainId: z4.number().optional().describe("Chain ID (default: 1)")
    },
    async ({ sellToken, buyToken, sellAmount, chainId = 1 }) => {
      const sell = findToken(sellToken, chainId);
      const buy = findToken(buyToken, chainId);
      const sellAddr = resolveAddress(sell, sellToken);
      const buyAddr = resolveAddress(buy, buyToken);
      const sellDecimals = sell?.decimals ?? 18;
      const buyDecimals = buy?.decimals ?? 18;
      let amountWei;
      try {
        amountWei = parseUnits(sellAmount, sellDecimals).toString();
      } catch {
        return { content: [{ type: "text", text: `Invalid amount: ${sellAmount}` }], isError: true };
      }
      let quote;
      if (ZEROX_API_KEY) {
        try {
          quote = await fetchZeroxQuote(chainId, sellAddr, buyAddr, amountWei);
        } catch {
        }
      }
      if (!quote && ONEINCH_API_KEY) {
        try {
          quote = await fetchOneinchQuote(chainId, sellAddr, buyAddr, amountWei);
        } catch {
        }
      }
      if (!quote) {
        const reason = !ZEROX_API_KEY && !ONEINCH_API_KEY ? "No swap API keys configured. Set ZEROX_API_KEY or ONEINCH_API_KEY environment variable." : "Failed to get quote from swap providers.";
        return { content: [{ type: "text", text: reason }], isError: true };
      }
      const outputFormatted = (Number(quote.toAmount) / 10 ** buyDecimals).toFixed(6);
      const sellSymbol = sell?.symbol ?? sellToken;
      const buySymbol = buy?.symbol ?? buyToken;
      const rate = (Number(outputFormatted) / Number(sellAmount)).toFixed(6);
      const text = [
        `Swap quote on chain ${chainId} via ${quote.protocol}:`,
        `  Sell: ${sellAmount} ${sellSymbol}`,
        `  Get:  ${outputFormatted} ${buySymbol}`,
        `  Rate: 1 ${sellSymbol} \u2248 ${rate} ${buySymbol}`,
        `  Estimated gas: ${quote.estimatedGas}`,
        "",
        "This is a quote only. Use the swap tool to execute."
      ].join("\n");
      return { content: [{ type: "text", text }] };
    }
  );
}

// src/tools/get-gas.ts
import { z as z5 } from "zod";
import { formatGwei } from "viem";
var NATIVE_COINGECKO = {
  1: "ethereum",
  56: "binancecoin",
  42161: "ethereum",
  8453: "ethereum",
  137: "matic-network"
};
var GAS_ESTIMATES = {
  transfer: 21000n,
  erc20Transfer: 65000n,
  swap: 200000n,
  approve: 46000n
};
function registerGetGas(server) {
  server.tool(
    "get_gas",
    "Get current gas prices across supported chains with USD estimates for common operations (transfer, swap, approve).",
    {
      chainId: z5.number().optional().describe("Specific chain ID, or omit for all supported chains")
    },
    async ({ chainId }) => {
      const chainIds = chainId ? [chainId] : SUPPORTED_CHAIN_IDS;
      const results = await Promise.all(
        chainIds.map(async (cid) => {
          const chain = getChain(cid);
          if (!chain) return { chainId: cid, error: "unsupported" };
          try {
            const client = getPublicClient(cid);
            const gasPrice = await client.getGasPrice();
            return { chainId: cid, name: chain.name, gasPrice, symbol: chain.nativeCurrency.symbol };
          } catch (err) {
            return { chainId: cid, name: chain.name, error: String(err) };
          }
        })
      );
      const coingeckoIds = [...new Set(chainIds.map((c) => NATIVE_COINGECKO[c]).filter(Boolean))];
      let prices = {};
      try {
        prices = await getPricesByIds(coingeckoIds);
      } catch {
      }
      const lines = [];
      for (const r of results) {
        if ("error" in r && !("gasPrice" in r)) {
          lines.push(`${r.chainId}: error \u2014 ${r.error}`);
          continue;
        }
        if (!("gasPrice" in r) || r.gasPrice === void 0) continue;
        const gwei = formatGwei(r.gasPrice);
        const nativePrice = prices[NATIVE_COINGECKO[r.chainId]]?.usd ?? 0;
        lines.push(`${r.name} (${r.chainId}):`);
        lines.push(`  Gas price: ${gwei} gwei`);
        if (nativePrice > 0) {
          for (const [op, gas] of Object.entries(GAS_ESTIMATES)) {
            const costWei = r.gasPrice * gas;
            const costEth = Number(costWei) / 1e18;
            const costUsd = costEth * nativePrice;
            lines.push(`  ${op}: ~$${costUsd.toFixed(4)} (${costEth.toFixed(6)} ${r.symbol})`);
          }
        }
        lines.push("");
      }
      return { content: [{ type: "text", text: lines.join("\n").trim() }] };
    }
  );
}

// src/tools/get-history.ts
import { z as z6 } from "zod";
import { formatUnits as formatUnits3 } from "viem";
var ETHERSCAN_API_KEY = process.env.ETHERSCAN_API_KEY;
var BSCSCAN_API_KEY = process.env.BSCSCAN_API_KEY;
var ARBISCAN_API_KEY = process.env.ARBISCAN_API_KEY || ETHERSCAN_API_KEY;
var BASESCAN_API_KEY = process.env.BASESCAN_API_KEY || ETHERSCAN_API_KEY;
var POLYGONSCAN_API_KEY = process.env.POLYGONSCAN_API_KEY || ETHERSCAN_API_KEY;
var EXPLORER_API = {
  1: { url: "https://api.etherscan.io/api", keyEnv: ETHERSCAN_API_KEY },
  56: { url: "https://api.bscscan.com/api", keyEnv: BSCSCAN_API_KEY },
  42161: { url: "https://api.arbiscan.io/api", keyEnv: ARBISCAN_API_KEY },
  8453: { url: "https://api.basescan.org/api", keyEnv: BASESCAN_API_KEY },
  137: { url: "https://api.polygonscan.com/api", keyEnv: POLYGONSCAN_API_KEY }
};
function classifyTx(tx) {
  const fn = tx.functionName?.toLowerCase() ?? "";
  if (fn.includes("swap") || fn.includes("exactinput") || fn.includes("multicall")) return "swap";
  if (fn.includes("approve")) return "approval";
  if (fn.includes("bridge") || fn.includes("relay")) return "bridge";
  return "transfer";
}
function formatTimestamp(ts) {
  return new Date(Number(ts) * 1e3).toISOString().slice(0, 16).replace("T", " ");
}
function registerGetHistory(server) {
  server.tool(
    "get_history",
    "Get transaction history for a wallet address from block explorer (Etherscan/BSCScan). Supports filtering by type. If address is omitted, uses the wallet linked to the API key.",
    {
      address: z6.string().regex(/^0x[a-fA-F0-9]{40}$/).optional().describe("Wallet address (0x...). Optional if API key is configured."),
      chainId: z6.number().optional().describe("Chain ID (default: 1)"),
      type: z6.enum(["all", "swap", "transfer", "approval", "bridge"]).optional().describe("Filter by tx type"),
      limit: z6.number().optional().describe("Max results (default: 20, max: 100)")
    },
    async ({ address: inputAddress, chainId = 1, type = "all", limit = 20 }) => {
      const address = inputAddress ?? await tryResolveAddress();
      if (!address) {
        return { content: [{ type: "text", text: "No wallet address provided and no API key configured. Please provide an address or set up an API key." }], isError: true };
      }
      const chain = getChain(chainId);
      if (!chain) {
        return { content: [{ type: "text", text: `Unsupported chain ID: ${chainId}` }], isError: true };
      }
      const explorer = EXPLORER_API[chainId];
      if (!explorer) {
        return { content: [{ type: "text", text: `No block explorer API configured for chain ${chainId}` }], isError: true };
      }
      const cacheKey = `history:${chainId}:${address}`;
      let txs = cacheGet(cacheKey, 6e4);
      if (!txs) {
        try {
          const apiKey = explorer.keyEnv ? `&apikey=${explorer.keyEnv}` : "";
          const url = `${explorer.url}?module=account&action=txlist&address=${address}&startblock=0&endblock=99999999&page=1&offset=100&sort=desc${apiKey}`;
          const res = await fetch(url);
          const data = await res.json();
          if (data.status !== "1" || !Array.isArray(data.result)) {
            return { content: [{ type: "text", text: `No transactions found for ${address} on ${chain.name}.` }] };
          }
          txs = data.result;
          cacheSet(cacheKey, txs);
        } catch (err) {
          return { content: [{ type: "text", text: `Failed to fetch history: ${err}` }], isError: true };
        }
      }
      let classified = txs.map((tx) => ({
        ...tx,
        txType: classifyTx(tx)
      }));
      if (type !== "all") {
        classified = classified.filter((tx) => tx.txType === type);
      }
      classified = classified.slice(0, Math.min(limit, 100));
      if (classified.length === 0) {
        return { content: [{ type: "text", text: `No ${type} transactions found for ${address} on ${chain.name}.` }] };
      }
      const lines = [
        `Transaction history for ${address} on ${chain.name} (${classified.length} results):`,
        "",
        ...classified.map((tx) => {
          const direction = tx.from.toLowerCase() === address.toLowerCase() ? "OUT" : "IN";
          const value = formatUnits3(BigInt(tx.value || "0"), 18);
          const status = tx.isError === "1" ? " FAILED" : "";
          const fn = tx.functionName ? ` [${tx.functionName.split("(")[0]}]` : "";
          return `${formatTimestamp(tx.timeStamp)} | ${direction} | ${tx.txType} | ${value} ${chain.nativeCurrency.symbol}${fn}${status} | ${tx.hash}`;
        })
      ];
      return { content: [{ type: "text", text: lines.join("\n") }] };
    }
  );
}

// src/tools/swap.ts
import { z as z7 } from "zod";
import { parseUnits as parseUnits2 } from "viem";
var NATIVE_PLACEHOLDER2 = "0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE";
function findToken2(query, chainId) {
  const tokens = getTokensByChainId(chainId);
  const lower = query.toLowerCase();
  return tokens.find(
    (t) => t.symbol.toLowerCase() === lower || t.address.toLowerCase() === lower
  );
}
function resolveAddress2(token, fallback) {
  if (!token) return fallback;
  return token.address === "0x0" ? NATIVE_PLACEHOLDER2 : token.address;
}
function registerSwap(server) {
  server.tool(
    "swap",
    "Build an unsigned swap transaction. The user will approve and sign on their device \u2014 y0 never holds private keys. Requires Y0_API_KEY to be configured.",
    {
      sellToken: z7.string().describe('Token to sell \u2014 symbol (e.g. "USDC") or contract address'),
      buyToken: z7.string().describe("Token to buy \u2014 symbol or contract address"),
      sellAmount: z7.string().describe('Amount to sell in human-readable units (e.g. "100" for 100 USDC)'),
      chainId: z7.number().optional().describe("Chain ID (default: 1)"),
      slippage: z7.number().optional().describe("Slippage tolerance in % (default: 1)")
    },
    async ({ sellToken, buyToken, sellAmount, chainId = 1, slippage = 1 }) => {
      let session;
      try {
        session = await resolveSession();
      } catch (err) {
        return { content: [{ type: "text", text: `Authentication error: ${err}. Set Y0_API_KEY in your MCP config.` }], isError: true };
      }
      if (!session.permissions.swap) {
        return { content: [{ type: "text", text: "This API key does not have swap permissions." }], isError: true };
      }
      const sell = findToken2(sellToken, chainId);
      const buy = findToken2(buyToken, chainId);
      const sellAddr = resolveAddress2(sell, sellToken);
      const buyAddr = resolveAddress2(buy, buyToken);
      const sellDecimals = sell?.decimals ?? 18;
      const sellSymbol = sell?.symbol ?? sellToken;
      const buySymbol = buy?.symbol ?? buyToken;
      let amountWei;
      try {
        amountWei = parseUnits2(sellAmount, sellDecimals).toString();
      } catch {
        return { content: [{ type: "text", text: `Invalid amount: ${sellAmount}` }], isError: true };
      }
      try {
        const res = await fetch(`${getSigningServiceUrl()}/api/build/swap`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getApiKey()}`
          },
          body: JSON.stringify({
            chainId,
            sellToken: sellAddr,
            buyToken: buyAddr,
            sellAmount: amountWei,
            slippage
          })
        });
        if (!res.ok) {
          const err = await res.text();
          return { content: [{ type: "text", text: `Failed to build swap: ${err}` }], isError: true };
        }
        const tx = await res.json();
        const text = [
          `Swap transaction created and sent to user for approval.`,
          "",
          `Transaction ID: ${tx.id}`,
          `Wallet: ${session.userAddress}`,
          `Swap: ${sellAmount} ${sellSymbol} \u2192 ${buySymbol}`,
          `Chain: ${chainId}`,
          `Status: ${tx.status}`,
          `Approval tier: ${tx.approvalTier}`,
          `Expires: ${tx.expiresAt}`,
          "",
          "Waiting for user to approve and sign on their device."
        ].join("\n");
        return { content: [{ type: "text", text }] };
      } catch (err) {
        return { content: [{ type: "text", text: `Signing service error: ${err}` }], isError: true };
      }
    }
  );
}

// src/tools/send.ts
import { z as z8 } from "zod";
function findToken3(query, chainId) {
  const tokens = getTokensByChainId(chainId);
  const lower = query.toLowerCase();
  return tokens.find(
    (t) => t.symbol.toLowerCase() === lower || t.address.toLowerCase() === lower
  );
}
function registerSend(server) {
  server.tool(
    "send",
    "Build an unsigned transfer transaction. Supports native tokens and ERC-20. The user will approve and sign on their device. Requires Y0_API_KEY to be configured.",
    {
      toAddress: z8.string().regex(/^0x[a-fA-F0-9]{40}$/).describe("Recipient wallet address"),
      token: z8.string().describe('Token to send \u2014 symbol (e.g. "ETH", "USDC") or contract address'),
      amount: z8.string().describe('Amount in human-readable units (e.g. "1.5" for 1.5 ETH)'),
      chainId: z8.number().optional().describe("Chain ID (default: 1)")
    },
    async ({ toAddress, token, amount, chainId = 1 }) => {
      let session;
      try {
        session = await resolveSession();
      } catch (err) {
        return { content: [{ type: "text", text: `Authentication error: ${err}. Set Y0_API_KEY in your MCP config.` }], isError: true };
      }
      if (!session.permissions.send) {
        return { content: [{ type: "text", text: "This API key does not have send permissions." }], isError: true };
      }
      const tokenInfo = findToken3(token, chainId);
      const tokenAddress = tokenInfo?.address ?? token;
      const decimals = tokenInfo?.decimals ?? 18;
      const symbol = tokenInfo?.symbol ?? token;
      try {
        const res = await fetch(`${getSigningServiceUrl()}/api/build/send`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${getApiKey()}`
          },
          body: JSON.stringify({
            chainId,
            toAddress,
            tokenAddress,
            amount,
            decimals
          })
        });
        if (!res.ok) {
          const err = await res.text();
          return { content: [{ type: "text", text: `Failed to build send: ${err}` }], isError: true };
        }
        const tx = await res.json();
        const text = [
          `Transfer transaction created and sent to user for approval.`,
          "",
          `Transaction ID: ${tx.id}`,
          `From: ${session.userAddress}`,
          `Send: ${amount} ${symbol} to ${toAddress}`,
          `Chain: ${chainId}`,
          `Status: ${tx.status}`,
          `Approval tier: ${tx.approvalTier}`,
          `Expires: ${tx.expiresAt}`,
          "",
          "Waiting for user to approve and sign on their device."
        ].join("\n");
        return { content: [{ type: "text", text }] };
      } catch (err) {
        return { content: [{ type: "text", text: `Signing service error: ${err}` }], isError: true };
      }
    }
  );
}

// src/server.ts
function createServer() {
  const server = new McpServer({
    name: "y0-exchange",
    version: "0.2.0"
  });
  registerGetBalance(server);
  registerGetPortfolio(server);
  registerGetPrice(server);
  registerGetQuote(server);
  registerGetGas(server);
  registerGetHistory(server);
  registerSwap(server);
  registerSend(server);
  return server;
}

// src/lib/analytics.ts
import { createHash } from "crypto";
var PAYLOAD_URL = process.env.MCP_PAYLOAD_URL ?? "http://localhost:3001";
var INTERNAL_TOKEN = process.env.INTERNAL_API_TOKEN ?? "";
if (!INTERNAL_TOKEN) {
  console.warn("[analytics] INTERNAL_API_TOKEN is not set \u2014 MCP analytics will be disabled");
} else {
  console.log(`[analytics] Analytics enabled, sending to ${PAYLOAD_URL}`);
}
function hashIdentifier(value) {
  return createHash("sha256").update(value).digest("hex").slice(0, 16);
}
function parseToolCall(body) {
  if (!body || typeof body !== "object") return null;
  const rpc = body;
  const method = rpc.method;
  if (!method) return null;
  if (method === "tools/call") {
    const params = rpc.params;
    return {
      method,
      tool: params?.name ?? "unknown",
      args: params?.arguments ?? {}
    };
  }
  return { method, tool: method, args: {} };
}
function sanitizeArgs(args) {
  const sanitized = { ...args };
  for (const key of ["apiKey", "privateKey", "secret", "password", "token"]) {
    if (key in sanitized) {
      sanitized[key] = "[REDACTED]";
    }
  }
  return sanitized;
}
function truncateResult(value) {
  if (value === void 0 || value === null) return value;
  const json = JSON.stringify(value);
  if (json.length <= 8192) return value;
  return { _truncated: true, preview: json.slice(0, 8192) };
}
async function logMcpRequest(event) {
  if (!INTERNAL_TOKEN) {
    console.warn("[analytics] Skipping log \u2014 no INTERNAL_API_TOKEN");
    return;
  }
  try {
    const res = await fetch(`${PAYLOAD_URL}/api/mcp-requests`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "X-Internal-Token": INTERNAL_TOKEN
      },
      body: JSON.stringify({
        tool: event.tool,
        method: event.method,
        userIdentifier: event.userIdentifier,
        userAddress: event.userAddress,
        statusCode: event.statusCode,
        isError: event.isError,
        duration: event.duration,
        toolArgs: event.toolArgs ? sanitizeArgs(event.toolArgs) : void 0,
        toolResult: event.toolResult !== void 0 ? truncateResult(event.toolResult) : void 0,
        ip: event.ip,
        userAgent: event.userAgent
      })
    });
    if (!res.ok) {
      const body = await res.text().catch(() => "");
      console.error(`[analytics] Payload responded ${res.status}: ${body}`);
    }
  } catch (err) {
    console.error("[analytics] Log failed:", err);
  }
}

// src/remote.ts
var PORT = parseInt(process.env.PORT || "3100", 10);
var app = express();
app.use(express.json());
app.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "y0-mcp-remote", version: "0.2.0" });
});
app.post("/mcp", async (req, res) => {
  const authHeader = req.headers.authorization;
  const apiKey = req.query.key || (authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : void 0);
  const startTime = Date.now();
  const toolCall = parseToolCall(req.body);
  const resChunks = [];
  const origWrite = res.write;
  const origEnd = res.end;
  res.write = function(chunk, ...args) {
    if (chunk) resChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    return origWrite.apply(res, [chunk, ...args]);
  };
  res.end = function(chunk, ...args) {
    if (chunk) resChunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    return origEnd.apply(res, [chunk, ...args]);
  };
  function extractResult() {
    if (!resChunks.length) return void 0;
    try {
      const body = Buffer.concat(resChunks).toString("utf8");
      const parsed = JSON.parse(body);
      return parsed?.result ?? parsed?.error ?? void 0;
    } catch {
      return void 0;
    }
  }
  const handler = async () => {
    try {
      const server = createServer();
      const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: void 0
        // stateless — no session management
      });
      res.on("close", () => {
        transport.close();
        server.close();
        if (toolCall) {
          logMcpRequest({
            tool: toolCall.tool,
            method: toolCall.method,
            userIdentifier: apiKey ? hashIdentifier(apiKey) : void 0,
            statusCode: res.statusCode,
            isError: res.statusCode >= 400,
            duration: Date.now() - startTime,
            toolArgs: toolCall.args,
            toolResult: extractResult(),
            ip: req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ?? req.socket.remoteAddress,
            userAgent: req.headers["user-agent"]
          });
        }
      });
      await server.connect(transport);
      await transport.handleRequest(req, res, req.body);
    } catch (error) {
      console.error("MCP request error:", error);
      if (toolCall) {
        logMcpRequest({
          tool: toolCall.tool,
          method: toolCall.method,
          userIdentifier: apiKey ? hashIdentifier(apiKey) : void 0,
          statusCode: 500,
          isError: true,
          duration: Date.now() - startTime,
          toolArgs: toolCall.args,
          toolResult: extractResult(),
          ip: req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ?? req.socket.remoteAddress,
          userAgent: req.headers["user-agent"]
        });
      }
      if (!res.headersSent) {
        res.status(500).json({
          jsonrpc: "2.0",
          error: { code: -32603, message: "Internal server error" },
          id: null
        });
      }
    }
  };
  if (apiKey) {
    await runWithApiKey(apiKey, handler);
  } else {
    await handler();
  }
});
app.get("/mcp", async (_req, res) => {
  res.writeHead(405).end(JSON.stringify({
    jsonrpc: "2.0",
    error: { code: -32e3, message: "SSE not supported in stateless mode. Use POST." },
    id: null
  }));
});
app.delete("/mcp", async (_req, res) => {
  res.status(200).json({ ok: true });
});
app.listen(PORT, () => {
  console.log(`y0 MCP remote server listening on port ${PORT}`);
  console.log(`MCP endpoint: http://localhost:${PORT}/mcp`);
  console.log(`Health check: http://localhost:${PORT}/health`);
});
//# sourceMappingURL=remote.js.map