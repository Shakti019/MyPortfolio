// src/app/auth/otp/page.tsx
"use client";

import { verifyOtp, generateAndSendOtp } from "../../actions/auth";
import { useState, useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";

function OTPInput({ name, value, onChange }: { name?: string, value: string, onChange: (val: string) => void }) {
  const inputs = useRef<(HTMLInputElement | null)[]>([]);

  // Initialize refs array
  if (inputs.current.length !== 6) {
    inputs.current = Array(6).fill(null);
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>, index: number) => {
    const val = e.target.value;
    // Allow digits only
    if (val && !/^\d+$/.test(val)) return;

    const newOtp = value.split("");
    // Ensure array is size 6
    while(newOtp.length < 6) newOtp.push("");

    // Handle paste or single digit
    if (val.length > 1) {
      const pasted = val.slice(0, 6).split("");
      for (let i = 0; i < 6; i++) {
        newOtp[i] = pasted[i] || "";
      }
      onChange(newOtp.join(""));
      // Focus last filled input
      const lastIndex = Math.min(val.length - 1, 5);
      inputs.current[lastIndex]?.focus();
    } else {
      newOtp[index] = val;
      onChange(newOtp.join(""));
      if (val && index < 5) {
        inputs.current[index + 1]?.focus();
      }
    }
  };
  
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
    if (e.key === "Backspace" && !value[index] && index > 0) {
      inputs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, '').slice(0, 6);
    if (pastedData) {
        onChange(pastedData);
        inputs.current[Math.min(pastedData.length - 1, 5)]?.focus();
    }
  };

  return (
    <div className="flex justify-center gap-2 sm:gap-4 my-6">
      {Array.from({ length: 6 }).map((_, index) => (
        <input
          key={index}
          type="text"
          maxLength={1}
          value={value[index] || ""}
          onChange={(e) => handleChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={index === 0 ? handlePaste : undefined}
          ref={(el) => { inputs.current[index] = el }}
          className="w-10 h-12 sm:w-12 sm:h-14 text-center text-xl sm:text-2xl font-bold border-2 border-gray-200 rounded-lg focus:border-black focus:ring-0 outline-none transition-all shadow-sm"
          placeholder="○"
          inputMode="numeric"
          autoComplete={index === 0 ? "one-time-code" : "off"}
        />
      ))}
      <input type="hidden" name={name} value={value} />
    </div>
  );
}

export default function OtpPage() {
  const [otp, setOtp] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [resendStatus, setResendStatus] = useState("Sending code...");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  useEffect(() => {
    let mounted = true;
    generateAndSendOtp().then((res: any) => {
      if (!mounted) return;
      if (res?.error) {
        if (!res.error.includes("Unauthorized")) {
             setError(res.error);
        }
        setResendStatus("");
      } else {
        setResendStatus("Code sent to your email!");
        setTimeout(() => setResendStatus(""), 5000);
      }
    });

    return () => { mounted = false; };
  }, []); // Only run on mount!

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (otp.length !== 6) return;
    
    setLoading(true);
    setError(null);

    const formData = new FormData();
    formData.append("otp", otp);

    try {
        const res = await verifyOtp(formData);
        if (res?.error) {
            setError(res.error); // "Invalid or expired OTP"
            setLoading(false);
        } else {
             // Success, redirect happens in server action
        }
    } catch (err) {
        console.error(err);
        setLoading(false);
    }
  }

  // Simplified UI
  return (
    <div className="flex bg-white min-h-screen items-center justify-center p-4 font-sans">
      <div className="w-full max-w-md p-8 space-y-8 animate-in fade-in duration-500">
        
        <div className="text-center space-y-2">
           <h1 className="text-3xl font-bold tracking-tight text-gray-900">Enter Code</h1>
           <p className="text-gray-500">
             We sent a verification code to your email.
           </p>
        </div>

        {resendStatus && (
          <div className="p-3 bg-blue-50 text-blue-600 text-sm text-center rounded-lg animate-pulse">
            {resendStatus}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-8">
          <OTPInput name="otp" value={otp} onChange={setOtp} />

          {error && (
            <div className="p-3 bg-red-50 text-red-600 text-sm rounded-lg text-center border border-red-100">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading || otp.length !== 6}
            className={`w-full py-3 px-4 bg-black text-white font-medium rounded-lg shadow-lg hover:bg-gray-800 transition-all ${
                (loading || otp.length !== 6) ? 'opacity-50 cursor-not-allowed' : 'hover:-translate-y-0.5'
            }`}
          >
            {loading ? <Loader2 className="w-5 h-5 animate-spin mx-auto" /> : "Verify and Continue"}
          </button>
        </form>

        <div className="text-center text-sm">
            <button 
              type="button"
              disabled={loading}
              onClick={() => {
                  setResendStatus("Resending...");
                  setError(null);
                  setOtp("");
                  generateAndSendOtp().then((res: any) => {
                      if (res?.error) setError(res.error);
                      else setResendStatus("New code sent!");
                  });
              }}
              className="text-gray-500 hover:text-black hover:underline transition-colors"
            >
                Didn't receive code? Resend
            </button>
        </div>
      </div>
    </div>
  );
}

