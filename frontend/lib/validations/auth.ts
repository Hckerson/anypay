import { z } from "zod";
import {
    EMAIL_REQUIRED,
    FULL_NAME_REQUIRED,
    PASSWORD_NUMBER_OR_SYMBOL,
    PASSWORD_REQUIRED,
    PASSWORD_RULES,
} from "@/lib/auth/constants";
import { PASSWORD_MAX_LENGTH, PASSWORD_MIN_LENGTH } from "@/lib/constants";
import { loginDtoSchema, registerDtoSchema } from "@/lib/contract/schemas";

const credentials = {
    email: z.string().email(),
    password: z.string().min(PASSWORD_MIN_LENGTH).max(PASSWORD_MAX_LENGTH),
};

export const loginSchema = loginDtoSchema.extend(credentials);

export const registerSchema = registerDtoSchema.extend(credentials);

export const signInSchema = loginDtoSchema.extend({
    email: z.string().trim().email(EMAIL_REQUIRED),
    password: z.string().min(1, PASSWORD_REQUIRED),
});

export const signUpSchema = registerDtoSchema.extend({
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
