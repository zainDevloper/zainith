"use client";

import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { AMBIENT_VOLUME, createAmbient } from "@/lib/ambient-sound";

type Engine = { ctx: AudioContext; master: GainNode; stop: () => void };
type AudioCtor = typeof AudioContext;

/**
 * Optional ambient sound — OFF by default and only ever started by a click.
 * The sound itself lives in src/lib/ambient-sound.ts.
 */
export function AmbientAudio() {
  const [on, setOn] = useState(false);
  const [failed, setFailed] = useState(false);
  const engine = useRef<Engine | null>(null);
  const suspendTimer = useRef<number | undefined>(undefined);

  const toggle = async () => {
    window.clearTimeout(suspendTimer.current);
    try {
      if (!on) {
        if (!engine.current) {
          const Ctor: AudioCtor | undefined =
            window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext;
          if (!Ctor) throw new Error("Web Audio not supported");
          const ctx = new Ctor();
          const { master, stop } = createAmbient(ctx);
          engine.current = { ctx, master, stop };
        }
        const { ctx, master } = engine.current;
        // Browsers only allow sound after a user click — resume() inside the click unlocks it.
        if (ctx.state !== "running") await ctx.resume();
        if (ctx.state !== "running") throw new Error("Audio blocked by the browser");
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
        master.gain.linearRampToValueAtTime(AMBIENT_VOLUME, ctx.currentTime + 1.5);
        setFailed(false);
        setOn(true);
      } else if (engine.current) {
        const { ctx, master } = engine.current;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
        master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.6);
        setOn(false);
        // pause the audio engine after the fade so it uses no CPU
        suspendTimer.current = window.setTimeout(() => void engine.current?.ctx.suspend(), 900);
      }
    } catch {
      setFailed(true);
      setOn(false);
    }
  };

  useEffect(
    () => () => {
      window.clearTimeout(suspendTimer.current);
      if (engine.current) {
        engine.current.stop();
        void engine.current.ctx.close();
      }
    },
    [],
  );

  const label = failed
    ? "Ambient sound unavailable in this browser"
    : on
      ? "Turn ambient sound off"
      : "Turn ambient sound on";

  return (
    <button
      type="button"
      onClick={toggle}
      aria-pressed={on}
      aria-label={label}
      title={failed ? "Sound couldn't start in this browser" : on ? "Ambient sound: on" : "Ambient sound: off"}
      className="relative grid size-10 place-items-center rounded-full border border-white/10 bg-white/[0.03] text-silver transition-colors hover:border-cyan/50 hover:text-white aria-pressed:border-cyan/50 aria-pressed:text-cyan"
    >
      {on ? <Volume2 aria-hidden="true" className="size-4" /> : <VolumeX aria-hidden="true" className="size-4" />}
      {/* small pulsing dot so it's obvious the sound is on */}
      {on && (
        <span aria-hidden="true" className="absolute right-1.5 top-1.5 size-1.5 animate-pulse rounded-full bg-cyan" />
      )}
    </button>
  );
}
