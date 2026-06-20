import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { REGISTER } from "@/constants/testIds";
import { AlertCircle, UserPlus } from "lucide-react";
import { toast } from "sonner";

export default function RegisterPage() {
  const { register } = useAuth();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [err, setErr] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setErr("");

    if (!name || !email || !password || !confirmPassword) {
      setErr("Please complete all inputs.");
      setSubmitting(false);
      return;
    }

    if (password !== confirmPassword) {
      setErr("Passwords do not match.");
      setSubmitting(false);
      return;
    }

    try {
      await register(name, email, password);
      toast.success("Account created successfully!");
      navigate("/");
    } catch (error) {
      setErr(error.message);
      toast.error(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-[#FDFBF7] min-h-[80vh] flex items-center justify-center py-16 sm:py-24 px-6">
      <div className="w-full max-w-md bg-white border border-[#E3DCD2] p-8 sm:p-12 space-y-8 shadow-sm">
        
        <div className="text-center space-y-3">
          <span className="font-sans text-xs uppercase tracking-[0.3em] text-[#D9534F] font-bold">Join Us Today</span>
          <h1 className="font-serif text-3xl sm:text-4xl text-[#1A1A1A]">Create Account</h1>
          <div className="h-[1px] w-12 bg-[#D9534F] mx-auto mt-2" />
        </div>

        {err && (
          <div 
            data-testid={REGISTER.errorMessage}
            className="bg-red-50 text-[#C9302C] text-sm p-4 font-sans flex items-start gap-3 border border-red-200"
          >
            <AlertCircle className="h-5 w-5 shrink-0 mt-0.5" />
            <span>{err}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Name input */}
          <div className="flex flex-col space-y-1.5">
            <label className="font-sans text-xs uppercase tracking-widest text-[#1A1A1A] font-bold">
              Full Name
            </label>
            <input
              type="text"
              required
              data-testid={REGISTER.nameInput}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="John Doe"
              className="bg-transparent border-b border-[#E3DCD2] rounded-none py-3 focus:outline-none focus:border-[#D9534F] font-sans text-sm"
            />
          </div>

          {/* Email input */}
          <div className="flex flex-col space-y-1.5">
            <label className="font-sans text-xs uppercase tracking-widest text-[#1A1A1A] font-bold">
              Email Address
            </label>
            <input
              type="email"
              required
              data-testid={REGISTER.emailInput}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="E.g. customer@example.com"
              className="bg-transparent border-b border-[#E3DCD2] rounded-none py-3 focus:outline-none focus:border-[#D9534F] font-sans text-sm"
            />
          </div>

          {/* Password input */}
          <div className="flex flex-col space-y-1.5">
            <label className="font-sans text-xs uppercase tracking-widest text-[#1A1A1A] font-bold">
              Password
            </label>
            <input
              type="password"
              required
              data-testid={REGISTER.passwordInput}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 characters"
              className="bg-transparent border-b border-[#E3DCD2] rounded-none py-3 focus:outline-none focus:border-[#D9534F] font-sans text-sm"
            />
          </div>

          {/* Password confirmation */}
          <div className="flex flex-col space-y-1.5">
            <label className="font-sans text-xs uppercase tracking-widest text-[#1A1A1A] font-bold">
              Confirm Password
            </label>
            <input
              type="password"
              required
              data-testid={REGISTER.passwordConfirmInput}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="bg-transparent border-b border-[#E3DCD2] rounded-none py-3 focus:outline-none focus:border-[#D9534F] font-sans text-sm"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            data-testid={REGISTER.submitButton}
            className="w-full bg-[#D9534F] text-white font-sans text-xs uppercase tracking-widest font-bold py-4 hover:bg-[#C9302C] transition-all disabled:opacity-50 flex items-center justify-center gap-2"
          >
            <UserPlus className="h-4 w-4" /> {submitting ? "Creating Account..." : "Sign Up"}
          </button>
        </form>

        <div className="text-center pt-4 border-t border-[#E3DCD2] text-xs font-sans text-[#6B6A68]">
          <p>
            Already have an account?{" "}
            <Link
              to="/login"
              data-testid={REGISTER.loginLink}
              className="text-[#D9534F] font-bold uppercase tracking-wider hover:underline"
            >
              Sign In
            </Link>
          </p>
        </div>

      </div>
    </div>
  );
}
