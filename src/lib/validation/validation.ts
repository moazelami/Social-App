
import { AppError } from "../error/error.js";
import type { ZodType } from "zod";

export const validateBody = <T extends ZodType>(
    dto: T,
    body: unknown
): T["_output"] => {
    const result = dto.safeParse(body);

    if (!result.success) {
        const errMessage = result.error.issues
            .map(
                (issue) =>
                    `${String(issue.path[0] ?? "error")}: ${issue.message}`
            )
            .join(", ");

        throw new AppError(errMessage, 400);
    }

    return result.data;
};
