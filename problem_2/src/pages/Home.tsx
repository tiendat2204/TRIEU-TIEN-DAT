import React, { useState, useCallback } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { useQuery } from '@tanstack/react-query';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowDownUp, Loader2, AlertCircle, TrendingUp } from 'lucide-react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
  FieldSet,
} from '@/components/ui/field';

import { priceApi } from '@/apis/priceApi';
import { swapSchema, type SwapFormData } from '@/zod/swapSchema';
import { cn } from '@/lib/utils';
import type { Token } from '@/types/token';
import { NumberInput } from '@/components/ui/NumberInput';

const Home: React.FC = () => {
  const { data: tokens = [], isLoading, error: fetchError } = useQuery<Token[]>({
    queryKey: ['tokenPrices'],
    queryFn: async () => {
      const data = await priceApi.getPrices();

      // Group by currency and get the latest price
      const tokenMap = new Map<string, Token>();
      data.forEach((item) => {
        if (item.price && item.price > 0) {
          const existing = tokenMap.get(item.currency);
          if (!existing || new Date(item.date) > new Date(existing.price.toString())) {
            tokenMap.set(item.currency, {
              currency: item.currency,
              price: item.price,
              date: item.date,
              icon: `https://raw.githubusercontent.com/Switcheo/token-icons/main/tokens/${item.currency}.svg`,
            });
          }
        }
      });

      return Array.from(tokenMap.values());
    },
    staleTime: 30 * 1000,
    refetchInterval: 60 * 1000,
  });

  const [toAmount, setToAmount] = useState<string>('');
  const [converting, setConverting] = useState(false);
  const [imgErrors, setImgErrors] = useState<Set<string>>(new Set());
  const [exchangeRate, setExchangeRate] = useState<number | null>(null);

  const form = useForm<SwapFormData>({
    resolver: zodResolver(swapSchema),
    defaultValues: {
      fromToken: '',
      toToken: '',
      fromAmount: '',
    },
    mode: 'onChange',
  });

  // Calculate exchange rate
  const calculateToAmount = useCallback(
    (fromToken: string, toToken: string, fromAmount: string) => {
      if (!fromToken || !toToken || !fromAmount) {
        setToAmount('');
        setExchangeRate(null);
        return;
      }

      const fromTokenData = tokens.find((t) => t.currency === fromToken);
      const toTokenData = tokens.find((t) => t.currency === toToken);

      if (!fromTokenData || !toTokenData) {
        setToAmount('');
        setExchangeRate(null);
        return;
      }

      setConverting(true);
      setTimeout(() => {
        const amount = parseFloat(fromAmount);
        const rate = fromTokenData.price / toTokenData.price;
        setExchangeRate(rate);

        if (!isNaN(amount) && amount > 0) {
          const result = amount * rate;
          setToAmount(result.toFixed(6));
        } else {
          setToAmount('');
        }
        setConverting(false);
      }, 300);
    },
    [tokens]
  );

  const handleSwapTokens = () => {
    const values = form.getValues();
    form.setValue('fromToken', values.toToken);
    form.setValue('toToken', values.fromToken);
  };

  const handleImageError = (currency: string) => {
    setImgErrors((prev) => new Set(prev).add(currency));
  };

  const getTokenIcon = (currency: string) => {
    if (imgErrors.has(currency)) {
      return null;
    }
    return `https://raw.githubusercontent.com/Switcheo/token-icons/main/tokens/${currency}.svg`;
  };

  const onSubmit = (data: SwapFormData) => {
    calculateToAmount(data.fromToken, data.toToken, data.fromAmount);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-gray-50">
        <Loader2 className="w-12 h-12 animate-spin text-gray-600 mb-4" />
        <p className="text-gray-600 font-medium">Loading prices...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gray-50">
      <Card className="w-full max-w-lg shadow-lg border bg-white">
        <CardHeader className="text-center pb-2">
          <CardTitle className="text-3xl font-bold text-gray-900">
            Swap Tokens
          </CardTitle>
          <CardDescription>Exchange your tokens instantly</CardDescription>
        </CardHeader>

        <CardContent>
          {fetchError && (
            <Alert variant="destructive" className="mb-5">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                {fetchError instanceof Error ? fetchError.message : 'Failed to fetch prices'}
              </AlertDescription>
            </Alert>
          )}

          <form id="swap-form" onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              {/* From Token Section */}
              <FieldSet>
                <Controller
                  name="fromToken"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="fromToken">From</FieldLabel>
                      <FieldDescription>Select the token you want to swap</FieldDescription>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger id="fromToken" className="h-12" aria-invalid={fieldState.invalid}>
                          <SelectValue placeholder="Select token" />
                        </SelectTrigger>
                        <SelectContent>
                          {tokens.map((token) => (
                            <SelectItem
                              key={token.currency}
                              value={token.currency}
                              disabled={token.currency === form.getValues('toToken')}
                            >
                              <div className="flex items-center gap-2">
                                {getTokenIcon(token.currency) ? (
                                  <img
                                    src={getTokenIcon(token.currency)!}
                                    alt={token.currency}
                                    className="w-6 h-6 rounded-full"
                                    onError={() => handleImageError(token.currency)}
                                  />
                                ) : (
                                  <div className="w-6 h-6 rounded-full bg-gray-400 flex items-center justify-center text-white text-xs font-bold">
                                    {token.currency.charAt(0)}
                                  </div>
                                )}
                                <span>{token.currency}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldState.invalid && (
                        <FieldError>{fieldState.error?.message}</FieldError>
                      )}
                    </Field>
                  )}
                />

                  <Controller
                  name="fromAmount"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="fromAmount">Amount</FieldLabel>
                      <NumberInput
                        value={field.value ? parseFloat(field.value) : undefined}
                        onValueChange={(val) => field.onChange(val?.toString() || '')}
                        min={0}
                        prefix={form.getValues('fromToken') || undefined}
                        decimalScale={6}
                        id="fromAmount"
                        hiddenButtons
                        placeholder="0.00"
                        aria-invalid={fieldState.invalid}
                      />
                      {fieldState.invalid && (
                        <FieldError>{fieldState.error?.message}</FieldError>
                      )}
                    </Field>
                  )}
                />
              </FieldSet>

              {/* Swap Button */}
              <div className="flex justify-center -my-2">
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleSwapTokens}
                  disabled={!form.getValues('fromToken') && !form.getValues('toToken')}
                  className="rounded-full h-12 w-12 border-2 hover:bg-gray-100 transition-all z-10"
                >
                  <ArrowDownUp className="h-5 w-5" />
                </Button>
              </div>

              {/* To Token Section */}
              <FieldSet>
                <Controller
                  name="toToken"
                  control={form.control}
                  render={({ field, fieldState }) => (
                    <Field data-invalid={fieldState.invalid}>
                      <FieldLabel htmlFor="toToken">To</FieldLabel>
                      <FieldDescription>Select the token you want to receive</FieldDescription>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger id="toToken" className="h-12" aria-invalid={fieldState.invalid}>
                          <SelectValue placeholder="Select token" />
                        </SelectTrigger>
                        <SelectContent>
                          {tokens.map((token) => (
                            <SelectItem
                              key={token.currency}
                              value={token.currency}
                              disabled={token.currency === form.getValues('fromToken')}
                            >
                              <div className="flex items-center gap-2">
                                {getTokenIcon(token.currency) ? (
                                  <img
                                    src={getTokenIcon(token.currency)!}
                                    alt={token.currency}
                                    className="w-6 h-6 rounded-full"
                                    onError={() => handleImageError(token.currency)}
                                  />
                                ) : (
                                  <div className="w-6 h-6 rounded-full bg-gray-400 flex items-center justify-center text-white text-xs font-bold">
                                    {token.currency.charAt(0)}
                                  </div>
                                )}
                                <span>{token.currency}</span>
                              </div>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      {fieldState.invalid && (
                        <FieldError>{fieldState.error?.message}</FieldError>
                      )}
                    </Field>
                  )}
                />

                <Field>
                  <FieldLabel>You Receive</FieldLabel>
                  <div className="relative">
                    <Input
                      value={toAmount}
                      readOnly
                      placeholder="0.00"
                      className={cn(
                        converting && 'opacity-50'
                      )}
                    />
                    {converting && (
                      <div className="absolute right-3 top-1/2 -translate-y-1/2">
                        <Loader2 className="h-5 w-5 animate-spin text-gray-600" />
                      </div>
                    )}
                  </div>
                </Field>
              </FieldSet>

              {/* Exchange Rate Info */}
              {exchangeRate && form.getValues('fromToken') && form.getValues('toToken') && (
                <div className="flex items-center flex-wrap justify-between p-3 rounded-xl bg-gray-100 text-sm">
                  <div className="flex items-center gap-2 text-gray-600">
                    <TrendingUp className="h-4 w-4" />
                    <span>Exchange Rate</span>
                  </div>
                  <span className="font-medium text-gray-800">
                    1 {form.getValues('fromToken')} = {exchangeRate.toFixed(6)} {form.getValues('toToken')}
                  </span>
                </div>
              )}

              {/* Submit Button */}
              <Button
                type="submit"
                disabled={!form.formState.isValid || converting}
              >
                {converting ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="h-5 w-5 animate-spin" />
                    Converting...
                  </span>
                ) : (
                  'Swap Tokens'
                )}
              </Button>
            </FieldGroup>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default Home;