import { z } from "zod";

/**
 * Validações de conta. As mesmas regras rodam no navegador e, com o Supabase, nas Server Actions.
 * Senha (SPEC §6): mínimo de 10 caracteres, sem regra de composição, aceita colar e gerenciador
 * (WCAG 3.3.8). A checagem de senha vazada é do Supabase (leaked password protection).
 */
export const PASSWORD_MIN = 10;

const email = z.string().trim().min(1, "Informe seu e-mail.").email("Digite um e-mail completo, como nome@dominio.com").max(254);

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Informe sua senha."),
});

export const accountSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome completo.").max(120, "Use até 120 caracteres."),
  email,
  password: z.string().min(PASSWORD_MIN, `Use ${PASSWORD_MIN} caracteres ou mais.`).max(128, "Use até 128 caracteres."),
});

export const orgTypes = [
  { value: "estudio", label: "Estúdio de games" },
  { value: "fundo", label: "Fundo ou investidor" },
  { value: "governo", label: "Governo ou órgão público" },
  { value: "pesquisa", label: "Universidade ou centro de pesquisa" },
  { value: "outro", label: "Outro" },
] as const;

export const countries = [
  { value: "BR", label: "Brasil" },
  { value: "ZA", label: "África do Sul" },
  { value: "CN", label: "China" },
  { value: "AE", label: "Emirados Árabes Unidos" },
  { value: "IN", label: "Índia" },
  { value: "ID", label: "Indonésia" },
  { value: "RU", label: "Rússia" },
  { value: "XX", label: "Outro país" },
] as const;

export const profileSchema = z
  .object({
    kind: z.enum(["membro", "pesquisador"]),
    org: z.string().trim().min(2, "Informe a organização.").max(160, "Use até 160 caracteres."),
    orgType: z.enum(orgTypes.map((o) => o.value) as [string, ...string[]]),
    country: z.enum(countries.map((c) => c.value) as [string, ...string[]]),
    researcherId: z.string().trim().max(200),
  })
  .superRefine((v, ctx) => {
    if (v.kind !== "pesquisador") return;
    const ok = /^(\d{4}-){3}\d{3}[\dX]$/.test(v.researcherId) || /lattes\.cnpq\.br\/\d{16}/.test(v.researcherId);
    if (!ok)
      ctx.addIssue({
        code: "custom",
        path: ["researcherId"],
        message: "Informe o ORCID (0000-0000-0000-0000) ou o link do Lattes.",
      });
  });

export const consentSchema = z.object({
  terms: z.literal(true, { errorMap: () => ({ message: "Aceite os Termos de Uso e a Política de Privacidade para criar a conta." }) }),
  adult: z.literal(true, { errorMap: () => ({ message: "O Hub é só para maiores de 18 anos." }) }),
  connections: z.boolean(),
  cooperative: z.boolean(),
  newsletter: z.boolean(),
});

export const resetSchema = z.object({ email });
export const otpSchema = z.object({
  code: z.string().regex(/^\d{6}$/, "Digite os 6 números do app autenticador."),
  trust: z.boolean(),
});
export const recoverySchema = z.object({
  code: z.string().trim().regex(/^[a-z0-9]{5}-[a-z0-9]{5}$/i, "O código de recuperação tem o formato xxxxx-xxxxx."),
  trust: z.boolean(),
});

export type AccountInput = z.infer<typeof accountSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type ConsentInput = z.infer<typeof consentSchema>;
