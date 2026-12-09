import { z } from "zod";
import { subjects, type SubjectKey } from "@/content/contato";

const keys = subjects.map((s) => s.key) as [SubjectKey, ...SubjectKey[]];

/** Validação do formulário de Contato: a mesma regra roda no navegador e na Server Action. */
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome.").max(120, "Use até 120 caracteres."),
  email: z.string().trim().email("Informe um e-mail válido, como voce@estudio.com.br.").max(254),
  org: z.string().trim().max(160, "Use até 160 caracteres.").optional().or(z.literal("")),
  subject: z.enum(keys, { errorMap: () => ({ message: "Escolha um assunto." }) }),
  message: z
    .string()
    .trim()
    .min(10, "Escreva pelo menos 10 caracteres.")
    .max(2000, "A mensagem pode ter até 2000 caracteres."),
});

export type ContactInput = z.infer<typeof contactSchema>;
export type FieldErrors = Partial<Record<keyof ContactInput, string>>;

export function fieldErrors(err: z.ZodError): FieldErrors {
  const out: FieldErrors = {};
  for (const i of err.issues) {
    const k = i.path[0] as keyof ContactInput;
    if (k && !out[k]) out[k] = i.message;
  }
  return out;
}
