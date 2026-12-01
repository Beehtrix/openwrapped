/** The message of anything thrown, for showing to the user. */
export const errorMessage = (e: unknown) => (e instanceof Error ? e.message : String(e))
