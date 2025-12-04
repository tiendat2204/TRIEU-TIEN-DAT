export interface TokenPrice {
  currency: string;
  date: string;
  price: number;
}

export interface Token {
  currency: string;
  price: number;
  date: string;
    icon?: string;
}


export interface ExchangeRateInfo {
  directRate: string;
  inverseRate: string;
  estimatedValueUSD: number;
}