"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useClerk, useSignIn, useUser } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Eye, EyeOff, ShieldCheck, CheckCircle2, Briefcase, Target, TrendingUp, Loader2 } from "lucide-react";

export default function Page() {
  const router = useRouter();
  const { signOut } = useClerk();
  const { isLoaded, signIn, setActive } = useSignIn();
  const { user } = useUser();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isLoaded || submitting) return;
    setSubmitting(true);
    setError("");

    try {
      if (user) {
        await signOut();
      }

      const result = await signIn.create({
        identifier: email.trim(),
        password,
      });

      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        router.push("/job-seeker");
      } else {
        setError("Please sign in with your email and password. Verification codes are not required.");
      }
    } catch (err) {
      const message =
        (err?.errors?.[0]?.code === "session_exists"
          ? "We found an active session and cleared it. Please try signing in again."
          : null) ||
        err?.errors?.[0]?.longMessage ||
        err?.errors?.[0]?.message ||
        "Could not sign in. Check your email and password.";
      setError(message);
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
                Welcome back — let's land your next opportunity
              </h1>
              <p className="text-white/85 mt-4 max-w-xl text-lg">
                Sign in to access your personalized job dashboard, AI-powered interview prep,
                and track every application in one place.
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
                <h2 className="text-3xl font-bold text-[#191011]">Sign in to your account</h2>
                <p className="text-[#191011]/70 mt-2">
                  Access your dashboard, AI interviews, and job recommendations.
                </p>
              </div>
              <Link
                href="/job-seeker/signup"
                className="text-sm font-semibold text-[#be3144] hover:text-[#f05941] transition-colors whitespace-nowrap"
              >
                Create account
              </Link>
            </div>

            <form className="space-y-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="email">Email address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="you@example.com"
                  className="h-12 bg-white"
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="flex items-center rounded-xl border border-[#e6dfe0] bg-white focus-within:ring-2 focus-within:ring-[#be3144]/20 focus-within:border-[#be3144] transition-all duration-200">
                  <input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    placeholder="Enter your password"
                    className="flex-1 h-12 px-4 outline-none bg-transparent"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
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
              </div>

              {error && <p className="text-sm text-red-600">{error}</p>}

              <Button
                type="submit"
                disabled={submitting}
                className="w-full h-12 text-base font-semibold bg-gradient-to-r from-[#be3144] to-[#f05941] hover:from-[#f05941] hover:to-[#ff7b54] text-white shadow-lg shadow-[#be3144]/20 border-0 flex items-center justify-center gap-2"
              >
                {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
                <span>{submitting ? "Signing in..." : "Sign in"}</span>
              </Button>

              <p className="text-sm text-gray-500 text-center">
                No verification codes needed — just use the email and password you set during sign-up.
              </p>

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
                <Link href="/employer/sign-in" className="text-[#be3144] hover:text-[#f05941] font-semibold">
                  Employer sign in
                </Link>
              </p>

              <p className="text-xs text-gray-500 text-center">
                Don't have an account?{" "}
                <Link href="/job-seeker/signup" className="text-[#be3144] hover:text-[#f05941] font-semibold">
                  Sign up for free
                </Link>
              </p>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
