// A TypeScript edit of https://developers.cloudflare.com/turnstile/get-started/server-side-validation/#implementation

interface TurnstileValidationResult {
  success: boolean;
  challenge_ts?: string;
  hostname?: string;
  "error-codes"?: string[];
  action?: string;
  cdata?: string;
  "metadata.ephemeral_id"?: string;
  // https://developers.cloudflare.com/turnstile/get-started/server-side-validation/#response-fields
}

export default class TurnstileValidator {
  private secretKey: string;
  private timeout: number;

  constructor(secretKey: string, timeout = 10000) {
    this.secretKey = secretKey;
    this.timeout = timeout;
  }

  async validate(
    token: string,
    remoteip?: string,
    options: {
      idempotencyKey?: string;
      expectedAction?: string;
      expectedHostname?: string;
    } = {}
  ) {
    // Input validation
    if (!token || typeof token !== "string") {
      return { success: false, error: "Invalid token format" };
    }

    if (token.length > 2048) {
      return { success: false, error: "Token too long" };
    }

    // Prepare request
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const formData = new FormData();
      formData.append("secret", this.secretKey);
      formData.append("response", token);

      if (remoteip) {
        formData.append("remoteip", remoteip);
      }

      if (options?.idempotencyKey) {
        formData.append("idempotency_key", options.idempotencyKey);
      }

      const response = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
        method: "POST",
        body: formData,
        signal: controller.signal,
      });

      const result = (await response.json()) as TurnstileValidationResult;

      // Additional validation
      if (result.success) {
        if (options?.expectedAction && result.action !== options?.expectedAction) {
          return {
            success: false,
            error: "Action mismatch",
            expected: options?.expectedAction,
            received: result.action,
          };
        }

        if (options?.expectedHostname && result.hostname !== options?.expectedHostname) {
          return {
            success: false,
            error: "Hostname mismatch",
            expected: options?.expectedHostname,
            received: result.hostname,
          };
        }
      }

      return result;
    } catch (error: unknown) {
      if (error instanceof Error) {
        console.error("Turnstile validation error:", error);
        if (error.name === "AbortError") {
          return { success: false, error: "Validation timeout" };
        }
      }
      return { success: false, error: "Internal error" };
    } finally {
      clearTimeout(timeoutId);
    }
  }
}
