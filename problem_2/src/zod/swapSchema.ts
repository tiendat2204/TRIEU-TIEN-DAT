import { z } from 'zod';

export const swapSchema = z.object({
  fromToken: z.string().min(1, 'Please select a token'),
  toToken: z.string().min(1, 'Please select a token'),
  fromAmount: z
    .string()
    .min(1, 'Amount is required')
    .refine((val) => !isNaN(parseFloat(val)) && parseFloat(val) > 0, {
      message: 'Amount must be greater than 0',
    }),
});

export type SwapFormData = z.infer<typeof swapSchema>;