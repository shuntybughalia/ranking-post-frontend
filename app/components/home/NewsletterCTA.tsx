"use client";

import { FormEvent, useState } from "react";
import { apiFetch, getErrorMessage } from "@/lib/api-client";

export default function NewsletterCTA() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setMessage("");
    setError(false);
    setLoading(true);

    try {
      await apiFetch("/api/newsletter", { method: "POST", json: { email } });
      setMessage("You're subscribed! Check your inbox for weekly insights.");
      setEmail("");
    } catch (error) {
      setError(true);
      setMessage(getErrorMessage(error));
    } finally {
      setLoading(false);
    }
  }

  return (
    <section className="relative mt-12 overflow-hidden rounded-2xl bg-linear-to-br from-indigo-950 to-[#17414b] px-5 py-10 sm:px-8 md:px-12 md:py-14">
      <div className="relative z-10 max-w-lg">
        <h2 className="text-2xl font-bold text-white md:text-3xl">
          Master the Search Results
        </h2>
        <p className="mt-3 text-sm leading-relaxed text-slate-300 md:text-base">
          Get weekly insights on guest posting, link building, and content
          strategy delivered straight to your inbox.
        </p>

        <form
          className="mt-6 flex flex-col gap-3 sm:flex-row"
          onSubmit={handleSubmit}
        >
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Enter your business email"
            aria-label="Email address"
            className="min-w-0 flex-1 rounded-lg border-0 bg-white px-4 py-3 text-sm text-foreground outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-400"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-lg bg-indigo-600 px-6 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
          >
            {loading ? "Subscribing..." : "Subscribe Now"}
          </button>
        </form>

        {message && (
          <p
            role="status"
            className={`mt-4 text-sm ${error ? "text-red-300" : "text-emerald-200"}`}
          >
            {message}
          </p>
        )}
      </div>

      <div className="pointer-events-none absolute right-8 top-1/2 hidden -translate-y-1/2 md:block">
        <svg
          width="160"
          height="160"
          viewBox="0 0 160 160"
          fill="none"
          className="opacity-10"
        >
          <path
            d="M20 120 L60 80 L90 95 L140 30"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M120 30 L140 30 L140 50"
            stroke="white"
            strokeWidth="6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    </section>
  );
}
