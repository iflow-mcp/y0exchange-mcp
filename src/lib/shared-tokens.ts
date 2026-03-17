// Inline tokens configuration to remove workspace dependency

export interface Token {
  address: string;
  symbol: string;
  name: string;
  decimals: number;
  chainId: number;
  coingeckoId?: string;
}

// Common tokens across chains
export const COMMON_TOKENS: Token[] = [
  // Native tokens
  { address: '0x0', symbol: 'ETH', name: 'Ethereum', decimals: 18, chainId: 1, coingeckoId: 'ethereum' },
  { address: '0x0', symbol: 'BNB', name: 'BNB', decimals: 18, chainId: 56, coingeckoId: 'binancecoin' },
  { address: '0x0', symbol: 'ETH', name: 'Ethereum', decimals: 18, chainId: 42161, coingeckoId: 'ethereum' },
  { address: '0x0', symbol: 'ETH', name: 'Ethereum', decimals: 18, chainId: 8453, coingeckoId: 'ethereum' },
  { address: '0x0', symbol: 'POL', name: 'Polygon', decimals: 18, chainId: 137, coingeckoId: 'matic-network' },
  
  // Ethereum ERC-20 tokens
  { address: '0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48', symbol: 'USDC', name: 'USD Coin', decimals: 6, chainId: 1, coingeckoId: 'usd-coin' },
  { address: '0xdAC17F958D2ee523a2206206994597C13D831ec7', symbol: 'USDT', name: 'Tether USD', decimals: 6, chainId: 1, coingeckoId: 'tether' },
  { address: '0x6B175474E89094C44Da98b954EedeAC495271d0F', symbol: 'DAI', name: 'Dai Stablecoin', decimals: 18, chainId: 1, coingeckoId: 'dai' },
  { address: '0xC02aaA39b223FE8D0A0e5C4F27eAD9083C756Cc2', symbol: 'WETH', name: 'Wrapped Ether', decimals: 18, chainId: 1, coingeckoId: 'weth' },
  
  // BNB Chain tokens
  { address: '0x8AC76a51cc950d9822D68b83fE1Ad97B32Cd580d', symbol: 'USDC', name: 'USD Coin', decimals: 18, chainId: 56, coingeckoId: 'usd-coin' },
  { address: '0x55d398326f99059fF775485246999027B3197955', symbol: 'USDT', name: 'Tether USD', decimals: 18, chainId: 56, coingeckoId: 'tether' },
  { address: '0x1AF3F329e8BE154074D8769D1FFa4eE058B1DBc3', symbol: 'DAI', name: 'Dai Stablecoin', decimals: 18, chainId: 56, coingeckoId: 'dai' },
  { address: '0xbb4CdB9CBd36B01bD1cBaEBF2De08d9173bc095c', symbol: 'WBNB', name: 'Wrapped BNB', decimals: 18, chainId: 56, coingeckoId: 'wbnb' },
  
  // Arbitrum tokens
  { address: '0xaf88d065e77c8cC2239327C5EDb3A432268e5831', symbol: 'USDC', name: 'USD Coin', decimals: 6, chainId: 42161, coingeckoId: 'usd-coin' },
  { address: '0xFd086bC7CD5C481DCC9C85ebE478A1C0b69FCbb9', symbol: 'USDT', name: 'Tether USD', decimals: 6, chainId: 42161, coingeckoId: 'tether' },
  { address: '0xDA10009cBd5D07dd0CeCc66161FC93D7c9000da1', symbol: 'DAI', name: 'Dai Stablecoin', decimals: 18, chainId: 42161, coingeckoId: 'dai' },
  { address: '0x82aF49447D8a07e3bd95BD0d56f35241523fBab1', symbol: 'WETH', name: 'Wrapped Ether', decimals: 18, chainId: 42161, coingeckoId: 'weth' },
  
  // Base tokens
  { address: '0x833589fCD6eDb6E08f4c7C32D4f71b54bDA02913', symbol: 'USDC', name: 'USD Coin', decimals: 6, chainId: 8453, coingeckoId: 'usd-coin' },
  { address: '0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb', symbol: 'DAI', name: 'Dai Stablecoin', decimals: 18, chainId: 8453, coingeckoId: 'dai' },
  { address: '0x4200000000000000000000000000000000000006', symbol: 'WETH', name: 'Wrapped Ether', decimals: 18, chainId: 8453, coingeckoId: 'weth' },
  
  // Polygon tokens
  { address: '0x3c499c542cEF5E3811e1192ce70d8cC03d5c3359', symbol: 'USDC', name: 'USD Coin', decimals: 6, chainId: 137, coingeckoId: 'usd-coin' },
  { address: '0xc2132D05D31c914a87C6611C10748AEb04B58e8F', symbol: 'USDT', name: 'Tether USD', decimals: 6, chainId: 137, coingeckoId: 'tether' },
  { address: '0x8f3Cf7ad23Cd3CaDbD9735AFf958023239c6A063', symbol: 'DAI', name: 'Dai Stablecoin', decimals: 18, chainId: 137, coingeckoId: 'dai' },
  { address: '0x0d500B1d8E8eF31E21C99d1Db9A6444d3ADf1270', symbol: 'WMATIC', name: 'Wrapped Matic', decimals: 18, chainId: 137, coingeckoId: 'wmatic' },
];

export function getTokensByChainId(chainId: number): Token[] {
  return COMMON_TOKENS.filter((t) => t.chainId === chainId);
}

export const ALL_TOKENS = COMMON_TOKENS;