
import { z } from "zod";

export const createPostDto = z.object({
    content: z.string().trim().min(4).max(200),
    allowComments: z.boolean().optional().default(true),
});

export type CreatePostDto = z.infer<typeof createPostDto>;

export const updatePostDto = z.object({
    content: z.string().trim().min(4).max(200).optional(),
    allowComments: z.boolean().optional(),
}).refine(
    (data) => Object.keys(data).length > 0,
    { message: "At least one field must be provided" }
);

export type UpdatePostDto = z.infer<typeof updatePostDto>;