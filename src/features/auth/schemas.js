import { z } from 'zod';
import { passwordRules } from './constants/passwordRules';

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  senha: z.string().min(1, 'Informe sua senha'),
});

export const registerSchema = z
  .object({
    nome: z.string().min(2, 'Mínimo de 2 caracteres').max(255, 'Máximo de 255 caracteres'),
    email: z.string().email('Email inválido'),
    senha: passwordRules,
    confirmacaoSenha: z.string(),
  })
  .refine((data) => data.senha === data.confirmacaoSenha, {
    message: 'As senhas não coincidem',
    path: ['confirmacaoSenha'],
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email('Email inválido'),
});

export const resetPasswordSchema = z
  .object({
    novaSenha: passwordRules,
    confirmacaoSenha: z.string(),
  })
  .refine((data) => data.novaSenha === data.confirmacaoSenha, {
    message: 'As senhas não coincidem',
    path: ['confirmacaoSenha'],
  });
