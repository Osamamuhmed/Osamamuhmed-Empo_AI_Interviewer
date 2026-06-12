"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Info, Eye, EyeOff, ShieldCheck, CheckCircle2, Phone } from "lucide-react";
import { useSignUp, useSignIn } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

const countries = [
  { code: "EG", dial: "+20", label: "Egypt" },
  { code: "SA", dial: "+966", label: "Saudi Arabia" },
  { code: "AE", dial: "+971", label: "UAE" },
  { code: "US", dial: "+1", label: "United States" },
];

export default function CompanySignupPage() {
  const [countryCode, setCountryCode] = useState(countries[0].dial);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    company: "",
    firstName: "",
    lastName: "",
    mobile: "",
    email: "",
    password: "",
    role: "",
    authorized: false,
  });
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [verificationNeeded, setVerificationNeeded] = useState(false);
  const [verificationCode, setVerificationCode] = useState("");

  const { signUp, isLoaded: signUpLoaded } = useSignUp();
  const { setActive } = useSignIn();
  const router = useRouter();

  const handleChange = (key) => (e) => {
    const value = e.target.type === "checkbox" ? e.target.checked : e.target.value;
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setVerificationNeeded(false);

    if (!signUpLoaded) return;
    if (submitting) return;
    if (!form.authorized) {
      setError("Please confirm you are authorized to use I-Hire on behalf of the company.");
      return;
    }
    if (!form.email || !form.password || !form.company || !form.firstName) {
      setError("Company, first name, email, and password are required.");
      return;
    }
    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    setSubmitting(true);
    try {
      const fullPhone = `${countryCode} ${form.mobile}`.trim();

      const signUpAttempt = await signUp.create({
        emailAddress: form.email,
        password: form.password,
        firstName: form.firstName,
        lastName: form.lastName,
        unsafeMetadata: {
          company: form.company,
          phone: fullPhone,
          hiringRole: form.role,
          source: "employer-company-signup",
          role: "employer",
        },
        publicMetadata: {
          role: "employer",
        },
      });

      const userId = signUpAttempt?.createdUserId || signUpAttempt?.id;

      // Persist recruiter profile in our DB (best-effort)
      if (userId) {
        await fetch("/api/user-profiles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            email: form.email,
            name: `${form.firstName} ${form.lastName}`.trim(),
            phone: fullPhone,
            currentCompany: form.company,
            currentPosition: form.role,
            isProfileComplete: false,
          }),
        }).catch(() => {});
      }

      // If Clerk auto-created a session, activate and redirect
      if (signUpAttempt?.createdSessionId) {
        await setActive({ session: signUpAttempt.createdSessionId });
        router.push("/dashboard");
        return;
      }

      // Otherwise, trigger email verification flow
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setVerificationNeeded(true);
      setError("We emailed you a 6-digit code. Enter it below to finish sign-up.");
    } catch (err) {
      console.error("Employer signup error", err);
      setError(err?.errors?.[0]?.longMessage || err.message || "Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    if (!signUpLoaded) return;
    if (!verificationCode) {
      setError("Enter the 6-digit code we sent to your email.");
      return;
    }
    setSubmitting(true);
    setError("");
    try {
      const attempt = await signUp.attemptEmailAddressVerification({
        code: verificationCode,
      });
      if (attempt?.createdSessionId) {
        await setActive({ session: attempt.createdSessionId });
        router.push("/dashboard");
      } else {
        setError("Verification failed. Please double-check the code.");
      }
    } catch (err) {
      console.error("Verification error", err);
      setError(err?.errors?.[0]?.longMessage || err.message || "Verification failed. Try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#fbf9f9] via-[#fff8f6] to-[#f1e9ea] text-gray-900">
      {/* Top bar for mobile */}
      <div className="lg:hidden sticky top-0 z-30 bg-white/90 backdrop-blur-sm border-b border-[#f1e9ea]">
        <div className="flex items-center justify-between px-5 py-3">
          <Link href="/" className="flex items-center gap-3">
            <Image src="/logo.png" width={36} height={36} alt="I-Hire logo" className="object-contain" />
            <span className="font-extrabold text-xl bg-gradient-to-r from-[#be3144] to-[#f05941] bg-clip-text text-transparent">
              I-Hire
            </span>
          </Link>
          <Link
            href="/dashboard"
            className="text-sm font-semibold text-[#be3144] hover:text-[#f05941] transition-colors"
          >
            Dashboard
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.1fr_0.9fr] min-h-screen">
        {/* Brand / hero side */}
        <div className="relative hidden lg:flex overflow-hidden">
          <Image
            src="https://images.unsplash.com/photo-1520607162513-77705c0f0d4a?auto=format&fit=crop&w=1600&q=80"
            alt="Team working"
            fill
            priority
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#be3144]/95 via-[#f05941]/85 to-[#191011]/60" />

          <div className="relative z-10 flex flex-col justify-between px-12 py-12 text-white">
            <div>
              <Link href="/" className="inline-flex items-center gap-3 mb-10">
                <div className="w-12 h-12 rounded-xl bg-white/15 flex items-center justify-center backdrop-blur-sm">
                  <Image src="/logo.png" width={30} height={30} alt="I-Hire logo" className="object-contain" />
                </div>
                <span className="text-2xl font-bold">I-Hire</span>
              </Link>

              <h1 className="text-4xl xl:text-5xl font-black leading-tight max-w-2xl">
                Create your company account and start hiring faster
              </h1>
              <p className="text-white/85 mt-4 max-w-xl text-lg">
                Post roles in minutes, reach verified talent across MENA, and manage your pipeline in one AI-powered
                workspace. No credit card needed.
              </p>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
                {[
                  { title: "10,000+", caption: "Roles posted" },
                  { title: "100K+", caption: "Active candidates" },
                  { title: "4.9 / 5", caption: "Employer rating" },
                  { title: "48 hrs", caption: "Avg. time to first shortlist" },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="p-4 rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm flex items-center justify-between"
                  >
                    <div>
                      <p className="text-2xl font-extrabold">{item.title}</p>
                      <p className="text-white/75 text-sm">{item.caption}</p>
                    </div>
                    <CheckCircle2 className="w-7 h-7 text-white/80" />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 text-white/80 text-sm">
              <ShieldCheck className="w-5 h-5" />
              <span>Data secured with enterprise-grade encryption</span>
            </div>
          </div>
        </div>

        {/* Form side */}
        <div className="flex items-center justify-center px-6 py-12 lg:px-12">
          <div className="w-full max-w-xl bg-white/80 backdrop-blur-md border border-[#f1e9ea] shadow-lg shadow-[#be3144]/5 rounded-2xl p-8 md:p-10">
            <div className="flex items-start justify-between gap-3 mb-6">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#be3144] mb-2">Employers</p>
                <h2 className="text-3xl font-bold text-[#191011]">Create a company account</h2>
                <p className="text-[#191011]/70 mt-2">
                  Start posting jobs and invite your team. No credit card needed.
                </p>
              </div>
              <Link
                href="/employer/sign-in"
                className="text-sm font-semibold text-[#be3144] hover:text-[#f05941] transition-colors"
              >
                Have an account?
              </Link>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="company">Company name</Label>
                <Input
                  id="company"
                  name="company"
                  placeholder="e.g. Nile Tech Solutions"
                  value={form.company}
                  onChange={handleChange("company")}
                  className="h-12 bg-white"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName">First name</Label>
                  <Input
                    id="firstName"
                    name="firstName"
                    placeholder="First name"
                    className="h-12 bg-white"
                    value={form.firstName}
                    onChange={handleChange("firstName")}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="lastName">Last name</Label>
                  <Input
                    id="lastName"
                    name="lastName"
                    placeholder="Last name"
                    className="h-12 bg-white"
                    value={form.lastName}
                    onChange={handleChange("lastName")}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="mobile">Mobile number</Label>
                <div className="flex rounded-xl border border-[#e6dfe0] overflow-hidden bg-white focus-within:ring-2 focus-within:ring-[#be3144]/20 focus-within:border-[#be3144] transition-all duration-200">
                  <div className="flex items-center px-3 gap-2 bg-[#f8f4f4] border-r border-[#e6dfe0]">
                    <Phone className="w-4 h-4 text-[#be3144]" />
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="bg-transparent text-sm font-semibold outline-none"
                      aria-label="Country code"
                    >
                      {countries.map((c) => (
                        <option key={c.code} value={c.dial}>
                          {c.code} {c.dial}
                        </option>
                      ))}
                    </select>
                  </div>
                  <input
                    id="mobile"
                    name="mobile"
                    type="tel"
                    className="flex-1 h-12 px-4 outline-none"
                    placeholder="Your phone number"
                    value={form.mobile}
                    onChange={handleChange("mobile")}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="email">Business email</Label>
                  <Info className="w-4 h-4 text-[#be3144]/80" aria-hidden />
                </div>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="name@company.com"
                    className="h-12 bg-white"
                    autoComplete="email"
                    value={form.email}
                    onChange={handleChange("email")}
                  />
                </div>

              <div className="space-y-2">
                <Label htmlFor="password">Create password</Label>
                <div className="flex items-center rounded-xl border border-[#e6dfe0] bg-white focus-within:ring-2 focus-within:ring-[#be3144]/20 focus-within:border-[#be3144] transition-all duration-200">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    minLength={8}
                    placeholder="At least 8 characters"
                    className="flex-1 h-12 px-4 outline-none bg-transparent"
                    value={form.password}
                    onChange={handleChange("password")}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="px-4 py-3 text-gray-500 hover:text-[#be3144] transition-colors"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                <p className="text-sm text-gray-500">Use at least 8 characters with a mix of letters & numbers.</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Which role are you hiring for?</Label>
                <Input
                  id="role"
                  name="role"
                  placeholder="Enter the job title you are looking to hire"
                  className="h-12 bg-white"
                  value={form.role}
                  onChange={handleChange("role")}
                />
                <p className="text-xs text-gray-500">e.g. Account Manager</p>
              </div>

              <label className="flex items-start gap-3 text-sm text-gray-700">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 rounded border-[#d6cfd0] accent-[#be3144]"
                  checked={form.authorized}
                  onChange={handleChange("authorized")}
                />
                <span>
                  I confirm that I am an employee of the company and I am authorized to use I-Hire services on its behalf.
                </span>
              </label>

              {error && <p className="text-sm text-red-600">{error}</p>}

              {verificationNeeded && (
                <div className="space-y-2 rounded-xl border border-[#f1e9ea] bg-white/70 p-4">
                  <Label htmlFor="verification">Email verification code</Label>
                  <Input
                    id="verification"
                    name="verification"
                    placeholder="Enter 6-digit code"
                    className="h-12 bg-white"
                    value={verificationCode}
                    onChange={(e) => setVerificationCode(e.target.value)}
                  />
                  <Button
                    type="button"
                    onClick={handleVerify}
                    disabled={submitting}
                    className="w-full h-11 text-sm font-semibold bg-gradient-to-r from-[#be3144] to-[#f05941] hover:from-[#f05941] hover:to-[#ff7b54] text-white"
                  >
                    {submitting ? "Verifying..." : "Verify & continue"}
                  </Button>
                </div>
              )}

              <Button
                type="submit"
                disabled={submitting || !signUpLoaded}
                className="w-full h-12 text-base font-semibold bg-gradient-to-r from-[#be3144] to-[#f05941] hover:from-[#f05941] hover:to-[#ff7b54] text-white shadow-lg shadow-[#be3144]/20 border-0"
              >
                {submitting ? "Creating account..." : "Create account & start hiring"}
              </Button>

              <p className="text-xs text-gray-500 text-center">
                By creating an account you agree to our{" "}
                <Link href="/terms" className="text-[#be3144] hover:text-[#f05941] font-semibold">
                  Terms of Service
                </Link>{" "}
                and{" "}
                <Link href="/privacy" className="text-[#be3144] hover:text-[#f05941] font-semibold">
                  Privacy Policy
                </Link>
                .
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
