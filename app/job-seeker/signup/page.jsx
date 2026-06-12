"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Info, Eye, EyeOff, ShieldCheck, CheckCircle2, Phone, Briefcase, GraduationCap, Target, TrendingUp } from "lucide-react";
import { useSignUp, useSignIn } from "@clerk/nextjs";
import { useRouter } from "next/navigation";

const countries = [
  { code: "EG", dial: "+20", label: "Egypt" },
  { code: "SA", dial: "+966", label: "Saudi Arabia" },
  { code: "AE", dial: "+971", label: "UAE" },
  { code: "US", dial: "+1", label: "United States" },
];

const experienceLevels = [
  { value: "", label: "Select experience level" },
  { value: "fresh", label: "Fresh Graduate (0-1 years)" },
  { value: "junior", label: "Junior (1-3 years)" },
  { value: "mid", label: "Mid-Level (3-5 years)" },
  { value: "senior", label: "Senior (5-8 years)" },
  { value: "lead", label: "Lead / Manager (8+ years)" },
  { value: "executive", label: "Executive / Director (10+ years)" },
];

export default function JobSeekerSignupPage() {
  const [countryCode, setCountryCode] = useState(countries[0].dial);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    mobile: "",
    email: "",
    password: "",
    desiredJobTitle: "",
    experienceLevel: "",
    agreeTerms: false,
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
    if (!form.agreeTerms) {
      setError("Please agree to the Terms of Service and Privacy Policy to continue.");
      return;
    }
    if (!form.email || !form.password || !form.firstName) {
      setError("First name, email, and password are required.");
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
          phone: fullPhone,
          desiredJobTitle: form.desiredJobTitle,
          experienceLevel: form.experienceLevel,
          source: "job-seeker-signup",
          role: "job-seeker",
        },
        publicMetadata: {
          role: "job-seeker",
        },
      });

      const userId = signUpAttempt?.createdUserId || signUpAttempt?.id;

      // Persist job seeker profile in our DB (best-effort)
      if (userId) {
        await fetch("/api/user-profiles", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            email: form.email,
            name: `${form.firstName} ${form.lastName}`.trim(),
            phone: fullPhone,
            currentPosition: form.desiredJobTitle,
            isProfileComplete: false,
          }),
        }).catch(() => {});
      }

      // If Clerk auto-created a session, activate and redirect
      if (signUpAttempt?.createdSessionId) {
        await setActive({ session: signUpAttempt.createdSessionId });
        router.push("/job-seeker");
        return;
      }

      // Otherwise, trigger email verification flow
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      setVerificationNeeded(true);
      setError("We emailed you a 6-digit code. Enter it below to finish sign-up.");
    } catch (err) {
      console.error("Job seeker signup error", err);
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
        router.push("/job-seeker");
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
            href="/job-seeker"
            className="text-sm font-semibold text-[#be3144] hover:text-[#f05941] transition-colors"
          >
            Browse Jobs
          </Link>
        </div>
      </div>

      <div className="grid lg:grid-cols-[1.1fr_0.9fr] min-h-screen">
        {/* Brand / hero side */}
        <div className="relative hidden lg:flex overflow-hidden">
          <Image
            src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1600&q=80"
            alt="People collaborating"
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
                Your next career move starts here
              </h1>
              <p className="text-white/85 mt-4 max-w-xl text-lg">
                Join thousands of professionals who found their dream jobs through I-Hire.
                AI-powered matching, interview prep, and career insights — all in one place.
              </p>

              <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl">
                {[
                  { title: "50,000+", caption: "Active job listings", icon: <Briefcase className="w-7 h-7 text-white/80" /> },
                  { title: "100K+", caption: "Successful placements", icon: <Target className="w-7 h-7 text-white/80" /> },
                  { title: "4.8 / 5", caption: "Job seeker rating", icon: <CheckCircle2 className="w-7 h-7 text-white/80" /> },
                  { title: "3 days", caption: "Avg. time to first interview", icon: <TrendingUp className="w-7 h-7 text-white/80" /> },
                ].map((item) => (
                  <div
                    key={item.title}
                    className="p-4 rounded-xl bg-white/10 border border-white/15 backdrop-blur-sm flex items-center justify-between"
                  >
                    <div>
                      <p className="text-2xl font-extrabold">{item.title}</p>
                      <p className="text-white/75 text-sm">{item.caption}</p>
                    </div>
                    {item.icon}
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-3 text-white/80 text-sm">
              <ShieldCheck className="w-5 h-5" />
              <span>Your data is protected with enterprise-grade security</span>
            </div>
          </div>
        </div>

        {/* Form side */}
        <div className="flex items-center justify-center px-6 py-12 lg:px-12">
          <div className="w-full max-w-xl bg-white/80 backdrop-blur-md border border-[#f1e9ea] shadow-lg shadow-[#be3144]/5 rounded-2xl p-8 md:p-10">
            <div className="flex items-start justify-between gap-3 mb-6">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.15em] text-[#be3144] mb-2">Job Seekers</p>
                <h2 className="text-3xl font-bold text-[#191011]">Create your account</h2>
                <p className="text-[#191011]/70 mt-2">
                  Start applying to jobs and get AI-powered career guidance. Free forever.
                </p>
              </div>
              <Link
                href="/sign-in"
                className="text-sm font-semibold text-[#be3144] hover:text-[#f05941] transition-colors whitespace-nowrap"
              >
                Have an account?
              </Link>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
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
                  <Label htmlFor="email">Email address</Label>
                  <Info className="w-4 h-4 text-[#be3144]/80" aria-hidden />
                </div>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="you@example.com"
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
                <Label htmlFor="desiredJobTitle">What job are you looking for?</Label>
                <Input
                  id="desiredJobTitle"
                  name="desiredJobTitle"
                  placeholder="Enter your desired job title"
                  className="h-12 bg-white"
                  value={form.desiredJobTitle}
                  onChange={handleChange("desiredJobTitle")}
                />
                <p className="text-xs text-gray-500">e.g. Software Engineer, Marketing Manager, Accountant</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="experienceLevel">Experience level</Label>
                <select
                  id="experienceLevel"
                  name="experienceLevel"
                  value={form.experienceLevel}
                  onChange={handleChange("experienceLevel")}
                  className="w-full h-12 px-4 rounded-xl border border-[#e6dfe0] bg-white text-sm outline-none focus:ring-2 focus:ring-[#be3144]/20 focus:border-[#be3144] transition-all duration-200"
                >
                  {experienceLevels.map((level) => (
                    <option key={level.value} value={level.value}>
                      {level.label}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-start gap-3 text-sm text-gray-700">
                <input
                  type="checkbox"
                  className="mt-1 h-4 w-4 rounded border-[#d6cfd0] accent-[#be3144]"
                  checked={form.agreeTerms}
                  onChange={handleChange("agreeTerms")}
                />
                <span>
                  I agree to I-Hire's{" "}
                  <Link href="/terms" className="text-[#be3144] hover:text-[#f05941] font-semibold">
                    Terms of Service
                  </Link>{" "}
                  and{" "}
                  <Link href="/privacy" className="text-[#be3144] hover:text-[#f05941] font-semibold">
                    Privacy Policy
                  </Link>
                  .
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
                {submitting ? "Creating account..." : "Create account & start exploring"}
              </Button>

              <div className="relative my-2">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-[#e6dfe0]" />
                </div>
                <div className="relative flex justify-center text-xs">
                  <span className="bg-white/80 px-3 text-gray-500">or</span>
                </div>
              </div>

              <p className="text-sm text-gray-600 text-center">
                Are you an employer?{" "}
                <Link href="/employer/company-signup" className="text-[#be3144] hover:text-[#f05941] font-semibold">
                  Create a company account
                </Link>
              </p>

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
