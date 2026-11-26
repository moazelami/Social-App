import { z } from "zod";
import { Gender } from "../../../lib/enum/enum.js";

export const updateProfileDTO = z.object({
    userName: z.string().trim().min(2).max(20).optional(),
    bio: z.string().trim().max(160).optional(),
    profilePicture: z.string().trim().optional(),
    gender: z.enum(Gender).optional(),
}).refine(
    (data) => Object.values(data).some(value => value !== undefined),
    { message: "At least one field is required" }
);

export type UpdateProfileDto = {
    userName?: string | undefined;
    bio?: string | undefined;
    profilePicture?: string | undefined;
    gender?: Gender | undefined;
};

export const updatePrivacyDto = z.object({
    isPrivate: z.boolean(),
});

export type UpdatePrivacyDto = z.infer<typeof updatePrivacyDto>;