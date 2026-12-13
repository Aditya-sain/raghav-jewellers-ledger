export interface SmsSendResult {
  delivered: boolean;
  provider: "fast2sms" | "twilio" | "console";
  maskedPhone: string;
  error?: string;
}

export function maskPhoneNumber(phone: string): string {
  const digits = phone.replace(/[^0-9]/g, "");
  if (digits.length < 4) return "******";
  return `${"*".repeat(Math.max(4, digits.length - 4))}${digits.slice(-4)}`;
}

/**
 * Dispatches an OTP via Fast2SMS or Twilio if configured in environment variables.
 * Falls back cleanly to server-console logging when no SMS gateway key is configured yet.
 */
export async function sendSmsOtp(phone: string, otp: string, purpose: string = "Login"): Promise<SmsSendResult> {
  const digits = phone.replace(/[^0-9]/g, "");
  const phone10 = digits.length >= 10 ? digits.slice(-10) : digits;
  const maskedPhone = maskPhoneNumber(phone10 || phone);

  // 1. Fast2SMS (India)
  const fast2smsKey = process.env.FAST2SMS_API_KEY;
  if (fast2smsKey && fast2smsKey.trim()) {
    try {
      const res = await fetch("https://www.fast2sms.com/dev/bulkV2", {
        method: "POST",
        headers: {
          authorization: fast2smsKey.trim(),
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          route: "otp",
          variables_values: otp,
          numbers: phone10,
        }),
      });
      const data = await res.json();
      if (res.ok && data.return) {
        return { delivered: true, provider: "fast2sms", maskedPhone };
      }
      console.error("[SMS][Fast2SMS] Delivery failed:", data);
      return {
        delivered: false,
        provider: "fast2sms",
        maskedPhone,
        error: data.message || "SMS API error",
      };
    } catch (err: any) {
      console.error("[SMS][Fast2SMS] Exception:", err);
    }
  }

  // 2. Twilio SMS
  const twilioSid = process.env.TWILIO_ACCOUNT_SID;
  const twilioToken = process.env.TWILIO_AUTH_TOKEN;
  const twilioFrom = process.env.TWILIO_FROM_NUMBER;
  if (twilioSid && twilioToken && twilioFrom) {
    try {
      const toNumber = phone10.length === 10 ? `+91${phone10}` : phone;
      const bodyParams = new URLSearchParams({
        To: toNumber,
        From: twilioFrom,
        Body: `Raghav Jewellers ${purpose} OTP: ${otp}. Valid for 10 minutes. Do not share with anyone.`,
      });
      const auth = Buffer.from(`${twilioSid}:${twilioToken}`).toString("base64");
      const res = await fetch(
        `https://api.twilio.com/2010-04-01/Accounts/${twilioSid}/Messages.json`,
        {
          method: "POST",
          headers: {
            Authorization: `Basic ${auth}`,
            "Content-Type": "application/x-www-form-urlencoded",
          },
          body: bodyParams.toString(),
        }
      );
      if (res.ok) {
        return { delivered: true, provider: "twilio", maskedPhone };
      }
      const errText = await res.text();
      console.error("[SMS][Twilio] Delivery failed:", errText);
    } catch (err: any) {
      console.error("[SMS][Twilio] Exception:", err);
    }
  }

  // 3. Console / Server Log fallback (visible to Developer in Render Logs / local terminal)
  console.log(
    `[OTP SMS - CONSOLE MODE] Purpose: ${purpose} | Phone: ${phone10 || phone} | 6-Digit OTP: ${otp}`
  );
  return { delivered: false, provider: "console", maskedPhone };
}
