function hasErrorCode(error: unknown): error is { code: string } {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    typeof (error as Record<string, unknown>).code === "string"
  );
}

/**
 * Whether a write failed because it collided with a unique index (Prisma
 * P2002). Worth telling apart: it is the one database error that is the
 * user's doing rather than a fault, so it deserves a message that says what
 * clashed instead of "something went wrong".
 */
export function isUniqueConstraintError(error: unknown): boolean {
  return hasErrorCode(error) && error.code === "P2002";
}
