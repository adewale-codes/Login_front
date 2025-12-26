"use client";

import { motion } from "framer-motion";
import clsx from "clsx";
import { Check, Undo2, RotateCcw } from "lucide-react";

export function Shell({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gradient-to-b from-zinc-950 via-zinc-950 to-zinc-900 text-zinc-100">
      <div className="mx-auto max-w-5xl px-4 py-10">{children}</div>
    </div>
  );
}

export function Card({
  title,
  subtitle,
  right,
  children,
}: {
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-3xl border border-white/10 bg-white/5 shadow-2xl backdrop-blur-xl">
      <div className="flex items-start justify-between gap-4 border-b border-white/10 p-6">
        <div>
          <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-zinc-300">{subtitle}</p>}
        </div>
        {right}
      </div>
      <div className="p-6">{children}</div>
    </div>
  );
}

export function Pill({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-200">
      {children}
    </span>
  );
}

export function Button({
  children,
  onClick,
  disabled,
  variant = "primary",
  type = "button",
}: {
  children: React.ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  variant?: "primary" | "ghost";
  type?: "button" | "submit";
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      className={clsx(
        "inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2 text-sm font-medium transition",
        "focus:outline-none focus:ring-2 focus:ring-white/30 disabled:opacity-40 disabled:cursor-not-allowed",
        variant === "primary" &&
          "bg-white text-zinc-950 hover:bg-zinc-100 active:bg-white/90",
        variant === "ghost" &&
          "border border-white/10 bg-white/0 text-zinc-100 hover:bg-white/5"
      )}
    >
      {children}
    </button>
  );
}

export function TextInput({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <div className="mb-2 text-sm text-zinc-200">{label}</div>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-zinc-100 placeholder:text-zinc-500 outline-none focus:ring-2 focus:ring-white/20"
      />
    </label>
  );
}

export function Stepper({
  step,
  total,
  label,
}: {
  step: number;
  total: number;
  label: string;
}) {
  const pct = Math.round((step / total) * 100);
  return (
    <div className="w-[260px]">
      <div className="flex items-center justify-between">
        <Pill>
          Step {step} / {total}
        </Pill>
        <span className="text-xs text-zinc-400">{pct}%</span>
      </div>
      <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-white/10">
        <div
          className="h-full rounded-full bg-white/70 transition-all"
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="mt-2 text-xs text-zinc-300">{label}</div>
    </div>
  );
}

export function ImageGrid({
  images,
  selected,
  max,
  onToggle,
  disabled,
}: {
  images: string[];
  selected: string[];
  max: number;
  onToggle: (id: string) => void;
  disabled?: boolean;
}) {
  return (
    <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
      {images.map((img) => {
        const isSelected = selected.includes(img);
        const isFull = !isSelected && selected.length >= max;

        return (
          <motion.button
            key={img}
            type="button"
            whileHover={{ scale: disabled ? 1 : 1.02 }}
            whileTap={{ scale: disabled ? 1 : 0.98 }}
            onClick={() => !disabled && !isFull && onToggle(img)}
            className={clsx(
              "group relative overflow-hidden rounded-2xl border p-2 text-left transition",
              isSelected
                ? "border-white/40 bg-white/10"
                : "border-white/10 bg-white/5 hover:bg-white/10",
              (disabled || isFull) && "opacity-60 cursor-not-allowed"
            )}
            aria-pressed={isSelected}
          >
            <div className="relative aspect-[4/3] overflow-hidden rounded-xl bg-zinc-900">
              {/* Using img for simplicity; you can swap to next/image later */}
              <img
                src={`/auth/${img}`}
                alt={img}
                className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
              />
              {isSelected && (
                <div className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white text-zinc-950">
                  <Check size={16} />
                </div>
              )}
            </div>
            <div className="mt-2 text-xs text-zinc-300">{img}</div>
          </motion.button>
        );
      })}
    </div>
  );
}

export function SequenceBar({
  sequence,
  onUndo,
  onReset,
}: {
  sequence: string[];
  onUndo: () => void;
  onReset: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/5 p-4">
      <div className="flex flex-wrap items-center gap-2">
        <Pill>Sequence</Pill>
        {sequence.length === 0 ? (
          <span className="text-sm text-zinc-400">No images selected yet</span>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            {sequence.map((s, i) => (
              <span
                key={`${s}-${i}`}
                className="inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-sm"
              >
                <span className="text-zinc-400">{i + 1}.</span> {s}
              </span>
            ))}
          </div>
        )}
      </div>
      <div className="flex items-center gap-2">
        <Button variant="ghost" onClick={onUndo} disabled={sequence.length === 0}>
          <Undo2 size={16} /> Undo
        </Button>
        <Button variant="ghost" onClick={onReset} disabled={sequence.length === 0}>
          <RotateCcw size={16} /> Reset
        </Button>
      </div>
    </div>
  );
}

export function Toast({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-200">
      {message}
    </div>
  );
}
