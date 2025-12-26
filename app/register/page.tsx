"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { postJSON, ApiResp } from "../apiClient";
import {
  Shell,
  Card,
  Stepper,
  TextInput,
  Button,
  ImageGrid,
  SequenceBar,
  Toast,
} from "@/components/ui";
import { motion } from "framer-motion";

const IMAGES = Array.from({ length: 12 }, (_, i) => `img${i + 1}.jpg`);

type ImageClick = { image_id: string; point: [number, number] };

export default function RegisterPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [username, setUsername] = useState("");

  // Level 1
  const [l1, setL1] = useState<string[]>([]);

  // Level 2 (one click per image chosen in Level 1)
  const [clicks, setClicks] = useState<ImageClick[]>([]);

  // Level 3
  const [seq, setSeq] = useState<string[]>([]);

  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [isRegistered, setIsRegistered] = useState(false);

  const l1Ok = username.trim().length >= 2 && l1.length === 3;
  const l2Ok = clicks.length === 3;
  const l3Ok = seq.length === 3;

  const stepLabel = useMemo(() => {
    if (step === 1) return "Choose 3 recognition images";
    if (step === 2) return "Click 1 point on each chosen image";
    return "Choose a 3-image sequence (order matters)";
  }, [step]);

  function toggleL1(id: string) {
    setL1((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });

    // If user changes L1 after clicking L2 points, reset L2 clicks (keeps logic consistent)
    setClicks([]);
  }

  function handleImageClick(image_id: string, e: React.MouseEvent<HTMLImageElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);

    setClicks((prev) => {
      if (prev.some((c) => c.image_id === image_id)) return prev; // already clicked this image
      return [...prev, { image_id, point: [x, y] }];
    });
  }

  function addSeq(id: string) {
    setSeq((prev) => {
      if (prev.includes(id)) return prev;
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });
  }

  async function submitRegister() {
    setBusy(true);
    setMsg("");
    try {
      const data = await postJSON<ApiResp>("/auth/register", {
        username,
        level1_images: l1,
        level2_clicks: clicks,
        level3_sequence: seq,
      });

      setMsg(data.message);
      setIsRegistered(true);
      setStep(3);
    } catch (err: any) {
      setMsg(err.message || "Registration failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell>
      <Card
        title="Create your visual password"
        subtitle="Three quick steps. Smooth, secure, and easy to remember."
        right={<Stepper step={step} total={3} label={stepLabel} />}
      >
        <div className="grid gap-6 lg:grid-cols-[1.1fr_.9fr]">
          <div className="space-y-5">
            <TextInput
              label="Username"
              value={username}
              onChange={setUsername}
              placeholder="e.g. adewa1"
            />

            <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-200">
              <div className="font-medium text-zinc-100">Pro tip</div>
              <div className="mt-1 text-zinc-300">
                Pick images you’ll recognize instantly. For Level 2, click one memorable
                spot on each chosen image (e.g. a corner, a distinct object).
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => setStep(1)} disabled={step === 1}>
                Level 1
              </Button>
              <Button variant="ghost" onClick={() => setStep(2)} disabled={!l1Ok || step === 2}>
                Level 2
              </Button>
              <Button variant="ghost" onClick={() => setStep(3)} disabled={!l1Ok || !l2Ok || step === 3}>
                Level 3
              </Button>
            </div>

            <div className="flex items-center justify-between gap-3">
              <Button
                variant="ghost"
                onClick={() => setStep((s) => (s > 1 ? ((s - 1) as any) : s))}
                disabled={step === 1}
              >
                Back
              </Button>

              {step < 3 ? (
                <Button
                  onClick={() => setStep((s) => (s < 3 ? ((s + 1) as any) : s))}
                  disabled={(step === 1 && !l1Ok) || (step === 2 && !l2Ok)}
                >
                  Continue
                </Button>
              ) : isRegistered ? (
                <Link
                  href="/login"
                  className="inline-flex items-center justify-center rounded-2xl bg-white px-4 py-2 text-sm font-medium text-zinc-950 hover:bg-zinc-100 active:bg-white/90"
                >
                  Go to Login
                </Link>
              ) : (
                <Button onClick={submitRegister} disabled={!l3Ok || busy}>
                  {busy ? "Creating..." : "Create account"}
                </Button>
              )}
            </div>

            <Toast message={msg} />
          </div>

          <motion.div
            key={step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="space-y-4"
          >
            {step === 1 && (
              <>
                <h2 className="text-lg font-semibold">Level 1 — Recognition</h2>
                <p className="text-sm text-zinc-300">
                  Select <b>exactly 3</b> images. Order doesn’t matter.
                </p>
                <ImageGrid images={IMAGES} selected={l1} max={3} onToggle={toggleL1} />
                <div className="text-sm text-zinc-300">
                  Selected: <span className="text-zinc-100">{l1.join(", ") || "—"}</span>
                </div>
              </>
            )}

            {step === 2 && (
              <>
                <h2 className="text-lg font-semibold">Level 2 — Click points on your chosen images</h2>
                <p className="text-sm text-zinc-300">
                  Click <b>one</b> memorable point on <b>each</b> of your selected images.
                </p>

                {l1.length !== 3 ? (
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-300">
                    Select 3 images in Level 1 first.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {l1.map((img) => {
                      const done = clicks.some((c) => c.image_id === img);
                      return (
                        <div key={img} className="rounded-2xl border border-white/10 bg-white/5 p-3">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-sm text-zinc-200">{img}</span>
                            <span className="text-xs text-zinc-400">{done ? "Clicked ✅" : "Click to set"}</span>
                          </div>

                          <div className="overflow-hidden rounded-xl border border-white/10 bg-zinc-900">
                            <img
                              src={`/auth/${img}`}
                              alt={img}
                              onClick={(e) => handleImageClick(img, e)}
                              className="h-44 w-full cursor-crosshair object-cover"
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-zinc-200">
                    Clicks: {clicks.length}/3
                  </span>
                  <Button variant="ghost" onClick={() => setClicks([])} disabled={clicks.length === 0}>
                    Reset clicks
                  </Button>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h2 className="text-lg font-semibold">Level 3 — Sequence</h2>
                <p className="text-sm text-zinc-300">
                  Select <b>3</b> images in the correct order.
                </p>

                <SequenceBar
                  sequence={seq}
                  onUndo={() => setSeq((prev) => prev.slice(0, -1))}
                  onReset={() => setSeq([])}
                />

                <ImageGrid images={IMAGES} selected={seq} max={3} onToggle={addSeq} />
              </>
            )}
          </motion.div>
        </div>
      </Card>
    </Shell>
  );
}
