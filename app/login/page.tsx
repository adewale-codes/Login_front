"use client";

import { useMemo, useState } from "react";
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

export default function LoginPage() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [username, setUsername] = useState("");

  const [l1, setL1] = useState<string[]>([]);
  const [clicks, setClicks] = useState<ImageClick[]>([]);
  const [seq, setSeq] = useState<string[]>([]);

  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  const stepLabel = useMemo(() => {
    if (step === 1) return "Verify recognition images";
    if (step === 2) return "Verify click points on chosen images";
    return "Verify image sequence";
  }, [step]);

  function toggleL1(id: string) {
    setL1((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 3) return prev;
      return [...prev, id];
    });

    setClicks([]);
  }

  function handleImageClick(image_id: string, e: React.MouseEvent<HTMLImageElement>) {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);

    setClicks((prev) => {
      if (prev.some((c) => c.image_id === image_id)) return prev;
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

  async function submitL1() {
    setBusy(true);
    setMsg("");
    try {
      const data = await postJSON<ApiResp>("/auth/login/l1", {
        username,
        level1_images: l1,
      });
      setMsg(data.message);
      setStep(2);
    } catch (err: any) {
      setMsg(err.message || "Level 1 failed");
    } finally {
      setBusy(false);
    }
  }

  async function submitL2() {
    setBusy(true);
    setMsg("");
    try {
      const data = await postJSON<ApiResp>("/auth/login/l2", {
        username,
        level2_clicks: clicks,
      });
      setMsg(data.message);
      setStep(3);
    } catch (err: any) {
      setMsg(err.message || "Level 2 failed");
    } finally {
      setBusy(false);
    }
  }

  async function submitL3() {
    setBusy(true);
    setMsg("");
    try {
      const data = await postJSON<ApiResp>("/auth/login/l3", {
        username,
        level3_sequence: seq,
      });
      setMsg(data.message);
    } catch (err: any) {
      setMsg(err.message || "Level 3 failed");
    } finally {
      setBusy(false);
    }
  }

  const canL1 = username.trim().length >= 2 && l1.length === 3;
  const canL2 = clicks.length === 3;
  const canL3 = seq.length === 3;

  return (
    <Shell>
      <Card
        title="Welcome back"
        subtitle="Login using your 3-level visual authentication."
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

            <div className="flex items-center gap-2">
              <Button variant="ghost" onClick={() => setStep(1)} disabled={step === 1}>
                Level 1
              </Button>
              <Button variant="ghost" onClick={() => setStep(2)} disabled={step === 2 || step < 2}>
                Level 2
              </Button>
              <Button variant="ghost" onClick={() => setStep(3)} disabled={step === 3 || step < 3}>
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

              {step === 1 && (
                <Button onClick={submitL1} disabled={!canL1 || busy}>
                  {busy ? "Checking..." : "Continue"}
                </Button>
              )}
              {step === 2 && (
                <Button onClick={submitL2} disabled={!canL2 || busy}>
                  {busy ? "Checking..." : "Continue"}
                </Button>
              )}
              {step === 3 && (
                <Button onClick={submitL3} disabled={!canL3 || busy}>
                  {busy ? "Checking..." : "Login"}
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
                  Select the same <b>3</b> images you registered with.
                </p>
                <ImageGrid images={IMAGES} selected={l1} max={3} onToggle={toggleL1} />
              </>
            )}

            {step === 2 && (
              <>
                <h2 className="text-lg font-semibold">Level 2 — Click points on chosen images</h2>
                <p className="text-sm text-zinc-300">
                  Click <b>one</b> memorable point on <b>each</b> selected image.
                </p>

                {l1.length !== 3 ? (
                  <div className="rounded-2xl border border-white/10 bg-white/5 p-4 text-sm text-zinc-300">
                    Complete Level 1 first.
                  </div>
                ) : (
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    {l1.map((img) => {
                      const done = clicks.some((c) => c.image_id === img);
                      return (
                        <div key={img} className="rounded-2xl border border-white/10 bg-white/5 p-3">
                          <div className="mb-2 flex items-center justify-between">
                            <span className="text-sm text-zinc-200">{img}</span>
                            <span className="text-xs text-zinc-400">{done ? "Clicked" : "Click to set"}</span>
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
                    Reset
                  </Button>
                </div>
              </>
            )}

            {step === 3 && (
              <>
                <h2 className="text-lg font-semibold">Level 3 — Sequence</h2>
                <p className="text-sm text-zinc-300">
                  Select the same <b>3</b> images in the correct order.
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
