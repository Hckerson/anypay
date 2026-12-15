import { z } from "zod";
import { updateUserDtoSchema } from "@/lib/contract/schemas";
import { EMAIL_INVALID, NAME_REQUIRED } from "@/lib/settings/constants";

export const profileSchema = updateUserDtoSchema
    .pick({ fullName: true, email: true, phoneNumber: true, bio: true })
    .extend({
        fullName: z.string().trim().min(1, NAME_REQUIRED),
        email: z.string().trim().email(EMAIL_INVALID).optional(),
    });

export type ProfileInput = z.infer<typeof profileSchema>;
