"use client";

import { useState } from "react";
import { useTenant } from "../TenantProvider";

/**
 * Online Banking — vertical-themed mock content.
 *
 * Demonstrates the step-up MFA outcome from the PRD: the
 * "Transfer" action prompts an ACR/AMR step-up if the feature
 * flag is on. Otherwise it completes inline.
 */
export function BankingContent() {
  const { tenant } = useTenant();
  const [stepUp, setStepUp] = useState(false);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="surface p-5 lg:col-span-2">
        <div className="flex items-center justify-between mb-3">
          <span className="text-xs uppercase tracking-widest" style={{ color: "var(--vertical-muted)" }}>
            Premier Checking · 1041
          </span>
          <span className="chip" style={{ fontSize: "0.625rem" }}>cleared</span>
        </div>
        <p className="text-4xl font-medium tracking-tight mb-1">$48,221.04</p>
        <p className="text-xs" style={{ color: "var(--vertical-muted)" }}>
          Available balance · Last sync 2 minutes ago
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button
            onClick={() => setStepUp(true)}
            className="btn-accent text-sm"
          >
            Transfer money
          </button>
          <button className="btn-ghost text-sm">Pay bill</button>
          <button className="btn-ghost text-sm">Statement</button>
        </div>
      </div>

      <div className="surface p-5">
        <p className="text-xs uppercase tracking-widest mb-3" style={{ color: "var(--vertical-muted)" }}>
          Linked accounts
        </p>
        <ul className="space-y-3 text-sm">
          {[
            { name: "High-Yield Savings", num: "9821", balance: "$112,402.78" },
            { name: "Investment", num: "5530", balance: "$284,019.00" },
            { name: "Credit Card", num: "1144", balance: "-$1,209.55" },
          ].map((acc) => (
            <li key={acc.num} className="flex items-center justify-between">
              <div>
                <div>{acc.name}</div>
                <div className="text-xs" style={{ color: "var(--vertical-muted)" }}>
                  •••• {acc.num}
                </div>
              </div>
              <span className="font-mono">{acc.balance}</span>
            </li>
          ))}
        </ul>
      </div>

      <div className="surface p-5 lg:col-span-3">
        <p className="text-xs uppercase tracking-widest mb-3" style={{ color: "var(--vertical-muted)" }}>
          Recent activity
        </p>
        <table className="w-full text-sm">
          <thead className="text-xs" style={{ color: "var(--vertical-muted)" }}>
            <tr>
              <th className="text-left font-normal py-2">Date</th>
              <th className="text-left font-normal py-2">Description</th>
              <th className="text-right font-normal py-2">Amount</th>
            </tr>
          </thead>
          <tbody>
            {[
              ["May 24", "Direct Deposit · Acme Corp", "+$6,420.00"],
              ["May 23", "ACH · Mortgage Payment", "-$2,140.00"],
              ["May 22", "Card · Whole Foods", "-$84.32"],
              ["May 22", "Wire · Charles Schwab", "-$5,000.00"],
              ["May 21", "Refund · United Airlines", "+$219.40"],
            ].map(([d, desc, amt]) => (
              <tr key={d + desc} style={{ borderTop: "1px solid var(--vertical-border)" }}>
                <td className="py-2.5">{d}</td>
                <td className="py-2.5">{desc}</td>
                <td className="py-2.5 text-right font-mono">{amt}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {stepUp && (
        <StepUpModal
          stepUpRequired={tenant.features.stepUp}
          onClose={() => setStepUp(false)}
        />
      )}
    </div>
  );
}

function StepUpModal({
  stepUpRequired,
  onClose,
}: {
  stepUpRequired: boolean;
  onClose: () => void;
}) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-6"
      style={{ background: "rgba(0,0,0,0.6)" }}
    >
      <div className="surface-strong p-6 max-w-md w-full">
        <p
          className="text-xs uppercase tracking-widest mb-2"
          style={{ color: "var(--vertical-muted)" }}
        >
          {stepUpRequired ? "Step-up authentication required" : "Confirm transfer"}
        </p>
        <h3 className="text-xl font-medium mb-2">
          {stepUpRequired ? "Verify it's you" : "Transfer ready"}
        </h3>
        <p
          className="text-sm mb-5"
          style={{ color: "var(--vertical-muted)" }}
        >
          {stepUpRequired
            ? "This action requires AAL2. Approve the push on Okta Verify or use a security key."
            : "Step-up MFA is disabled for this tenant. The transfer would post immediately."}
        </p>
        <div className="flex justify-end gap-2">
          <button onClick={onClose} className="btn-ghost text-sm">
            Cancel
          </button>
          <button onClick={onClose} className="btn-accent text-sm">
            {stepUpRequired ? "Approve push" : "Confirm transfer"}
          </button>
        </div>
      </div>
    </div>
  );
}
