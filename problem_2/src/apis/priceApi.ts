import type { TokenPrice } from "@/types/token";

export const priceApiUrl = "https://interview.switcheo.com/prices.json";

export const priceApi ={
    getPrices: async (): Promise<TokenPrice[]> => {
        const response = await fetch(priceApiUrl);
        if (!response.ok) {
            throw new Error('Failed to fetch prices');
        }
        const data = await response.json();
        return data;
    }
}