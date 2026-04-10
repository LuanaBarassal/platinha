import { z } from 'zod';

export const passwordRules = z
  .string()
  .min(8, 'Mínimo de 8 caracteres')
  .regex(/[a-z]/, 'Precisa ter uma letra minúscula')
  .regex(/[A-Z]/, 'Precisa ter uma letra maiúscula')
  .regex(/[0-9]/, 'Precisa ter um número')
  .regex(/[^a-zA-Z0-9]/, 'Precisa ter um caractere especial');
