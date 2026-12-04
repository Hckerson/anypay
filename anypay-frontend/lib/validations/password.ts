import { z } from "zod";
import { PASSWORD_MIN_LENGTH } from "@/lib/constants";
import {
    CURRENT_PASSWORD_REQUIRED,
    PASSWORD_TOO_SHORT,
} from "@/lib/settings/constants";

export const changePasswordSchema = z.object({
    currentPassword: z.string().min(1, CURRENT_PASSWORD_REQUIRED),
    newPassword: z.string().min(PASSWORD_MIN_LENGTH, PASSWORD_TOO_SHORT),
});

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
