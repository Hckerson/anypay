import { z } from "zod";
import { EMAIL_REQUIRED, FULL_NAME_REQUIRED, PASSWORD_NUMBER_OR_SYMBOL, PASSWORD_RULES } from "@/lib/auth/constants";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/lib/constants";
import { createUserDtoSchema } from "@/lib/contract/schemas";

export const createUserFormSchema = createUserDtoSchema.extend({
    fullName: z.string().trim().min(1, FULL_NAME_REQUIRED),
    email: z.string().trim().email(EMAIL_REQUIRED),
    password: z
        .string()
        .min(PASSWORD_MIN_LENGTH, PASSWORD_RULES.minimum)
        .regex(PASSWORD_NUMBER_OR_SYMBOL, PASSWORD_RULES.numberOrSymbol)
        .max(PASSWORD_MAX_LENGTH, PASSWORD_RULES.maximum),
    phoneNumber: z
        .string()
        .trim()
        .optional()
        .transform((value) => value || undefined),
});

export type CreateUserField = "fullName" | "email" | "password" | "phoneNumber";

export type CreateUserErrors = Partial<Record<CreateUserField, string>>;

export const createUserErrors = (error: z.ZodError): CreateUserErrors =>
    Object.fromEntries(error.issues.map((issue) => [String(issue.path[0]), issue.message]));
