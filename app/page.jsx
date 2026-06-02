"use client";

import Script from "next/script";
import { useRef, useState, useCallback, useEffect } from "react";
import { Hand, Zap } from "lucide-react";

export default function Home() {
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const narutooRef = useRef(null);
  const sasukeRef = useRef(null);
  const rasenganAudioRef = useRef(null);
  const chidoriAudioRef = useRef(null);
  const scriptsLoadedRef = useRef(0);

  const [status, setStatus] = useState("INITIALIZING...");
  const [activeL, setActiveL] = useState(false);
  const [activeR, setActiveR] = useState(false);

  const startTracking = useCallback(() => {
    const vElement = videoRef.current;
    const cElement = canvasRef.current;
    if (!vElement || !cElement) return;
    if (!window.Hands || !window.Camera || !window.drawConnectors) return;

    const ctx = cElement.getContext("2d");
    const n = narutooRef.current;
    const s = sasukeRef.current;

    let pwr = [0, 0];
    let wasOpen = [false, false];

    function checkOpen(pts) {
      let count = 0;
      const wrist = pts[0];
      const tips = [8, 12, 16, 20];
      const pips = [6, 10, 14, 18];
      for (let i = 0; i < tips.length; i++) {
        const tip = pts[tips[i]];
        const pip = pts[pips[i]];
        if (
          Math.hypot(tip.x - wrist.x, tip.y - wrist.y) >
          Math.hypot(pip.x - wrist.x, pip.y - wrist.y)
        )
          count++;
      }
      return count >= 3;
    }

    function onResults(res) {
      cElement.width = vElement.videoWidth;
      cElement.height = vElement.videoHeight;
      ctx.save();
      ctx.clearRect(0, 0, cElement.width, cElement.height);

      let fL = false;
      let fR = false;

      n.style.display = "none";
      s.style.display = "none";

      if (res.multiHandLandmarks && res.multiHandedness) {
        res.multiHandLandmarks.forEach((pts, i) => {
          const label = res.multiHandedness[i].label;
          const isR = label === "Right";
          const idx = isR ? 1 : 0;

          ctx.save();
          ctx.shadowBlur = 10;
          ctx.shadowColor = "#00fbff";
          window.drawConnectors(ctx, pts, window.HAND_CONNECTIONS, {
            color: "#00d4ff",
            lineWidth: 3,
          });
          window.drawLandmarks(ctx, pts, {
            color: "#ffffff",
            lineWidth: 1,
            radius: 2,
          });
          ctx.restore();

          const open = checkOpen(pts);
          pwr[idx] += open ? 0.05 : -0.15;
          pwr[idx] = Math.max(0, Math.min(1, pwr[idx]));

          if (open && !wasOpen[idx]) {
            const vid = isR ? s : n;
            vid.currentTime = 0;
            vid.play().catch(() => {});
          }
          wasOpen[idx] = open;

          if (isR) setActiveR(open);
          else setActiveL(open);

          const wrist = pts[0];
          const knk = pts[9];
          const card = cElement.parentElement;
          const cardRect = card.getBoundingClientRect();

          if (pwr[idx] > 0.01) {
            if (isR) {
              fR = true;
              const tx = (wrist.x + knk.x) / 2;
              const ty = (wrist.y + knk.y) / 2;
              s.style.left = `${(1 - tx) * cardRect.width}px`;
              s.style.top = `${ty * cardRect.height}px`;
              s.style.display = "block";
              s.style.opacity = pwr[idx];
            } else {
              fL = true;
              const dx = knk.x - wrist.x;
              const dy = knk.y - wrist.y;
              const tx = knk.x + dx * 0.8;
              const ty = knk.y + dy * 0.8;
              n.style.left = `${(1 - tx) * cardRect.width}px`;
              n.style.top = `${ty * cardRect.height - 120}px`;
              n.style.display = "block";
              n.style.opacity = pwr[idx];
            }
          }
        });
      }

      if (!fL) {
        pwr[0] = Math.max(0, pwr[0] - 0.15);
        if (pwr[0] > 0.01) {
          n.style.display = "block";
          n.style.opacity = pwr[0];
        }
        wasOpen[0] = false;
        setActiveL(false);
      }
      if (!fR) {
        pwr[1] = Math.max(0, pwr[1] - 0.15);
        if (pwr[1] > 0.01) {
          s.style.display = "block";
          s.style.opacity = pwr[1];
        }
        wasOpen[1] = false;
        setActiveR(false);
      }

      ctx.restore();
    }

    const h = new window.Hands({
      locateFile: (f) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${f}`,
    });

    h.setOptions({
      maxNumHands: 2,
      modelComplexity: 1,
      minDetectionConfidence: 0.65,
      minTrackingConfidence: 0.65,
    });

    h.onResults(onResults);

    const cam = new window.Camera(vElement, {
      onFrame: async () => {
        await h.send({ image: vElement });
      },
      width: 1280,
      height: 720,
    });

    cam
      .start()
      .then(() => setStatus("TRACKING ACTIVE"))
      .catch(() => setStatus("CAMERA ACCESS DENIED"));
  }, []);

  const onScriptReady = useCallback(() => {
    scriptsLoadedRef.current += 1;
    if (scriptsLoadedRef.current === 3) {
      startTracking();
    }
  }, [startTracking]);

  useEffect(() => {
    if (activeL && rasenganAudioRef.current) {
      rasenganAudioRef.current.currentTime = 0;
      rasenganAudioRef.current.play().catch(() => {});
    } else if (!activeL && rasenganAudioRef.current) {
      rasenganAudioRef.current.pause();
    }
  }, [activeL]);

  useEffect(() => {
    if (activeR && chidoriAudioRef.current) {
      chidoriAudioRef.current.currentTime = 0;
      chidoriAudioRef.current.play().catch(() => {});
    } else if (!activeR && chidoriAudioRef.current) {
      chidoriAudioRef.current.pause();
    }
  }, [activeR]);

  return (
    <>
      <Script
        id="mediapipe-camera"
        src="https://cdn.jsdelivr.net/npm/@mediapipe/camera_utils/camera_utils.js"
        strategy="afterInteractive"
        onReady={onScriptReady}
      />
      <Script
        id="mediapipe-hands"
        src="https://cdn.jsdelivr.net/npm/@mediapipe/hands/hands.js"
        strategy="afterInteractive"
        onReady={onScriptReady}
      />
      <Script
        id="mediapipe-drawing"
        src="https://cdn.jsdelivr.net/npm/@mediapipe/drawing_utils/drawing_utils.js"
        strategy="afterInteractive"
        onReady={onScriptReady}
      />

      <div
        className="min-h-screen flex flex-col"
        style={{ background: "var(--color-background)" }}
      >
        {/* GitHub Button */}
        <div className="github-btn-wrapper">
          <div className="github-tooltip">GitHub</div>
          <a
            href="https://github.com/r3nddy/Hand-Tracking-Rasengan"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="GitHub"
            className="github-btn"
          >
            <div className="filled" />
            <svg
              viewBox="0 0 16 16"
              fill="currentColor"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.01 8.01 0 0 0 16 8c0-4.42-3.58-8-8-8" />
            </svg>
          </a>
        </div>

        <div className="fixed inset-0 pointer-events-none z-0">
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage:
                "url('https://www.transparenttextures.com/patterns/carbon-fibre.png')",
            }}
          />
          <div
            className="absolute rounded-full"
            style={{
              top: "-10%",
              right: "-10%",
              width: "50%",
              height: "50%",
              background: "rgba(247,70,81,0.08)",
              filter: "blur(120px)",
            }}
          />
          <div
            className="absolute rounded-full"
            style={{
              bottom: "-10%",
              left: "-10%",
              width: "40%",
              height: "40%",
              background: "rgba(191,200,205,0.04)",
              filter: "blur(100px)",
            }}
          />
        </div>

        <main className="flex-1 flex items-center justify-center py-8 px-4 md:px-8 relative z-10">
          <div className="w-full max-w-4xl flex flex-col gap-6">
            <div className="flex items-center gap-4">
              <span
                className="w-1 h-8 block"
                style={{ background: "var(--color-primary)" }}
              />
              <div>
                <h1
                  className="font-headline-lg text-4xl font-bold"
                  style={{
                    color: "var(--color-on-surface)",
                    letterSpacing: "-0.02em",
                  }}
                >
                  Hand tracking Rasengan
                </h1>
                <p
                  className="font-label-tactical text-[11px] uppercase tracking-widest mt-1"
                  style={{ color: "var(--color-on-surface-variant)" }}
                >
                  MediaPipe Hand Detection · Real-time
                </p>
              </div>
            </div>

            {/* Single Camera Card */}
            <div
              className="relative rounded-xl overflow-hidden glass-card"
              style={{ aspectRatio: "16/9" }}
            >
              <div className="corner-bracket-tl" />
              <div className="corner-bracket-br" />

              {/* Camera source video*/}
              <video
                ref={videoRef}
                autoPlay
                playsInline
                muted
                className="absolute inset-0 w-full h-full object-cover"
                style={{ transform: "scaleX(-1)" }}
              />

              <canvas
                ref={canvasRef}
                className="absolute inset-0 w-full h-full"
                style={{
                  transform: "scaleX(-1)",
                  pointerEvents: "none",
                  zIndex: 2,
                }}
              />

              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background: "rgba(10,5,0,0.25)",
                  mixBlendMode: "multiply",
                  zIndex: 3,
                }}
              />

              {/* Naruto FX Left hand */}
              <video
                ref={narutooRef}
                src="/assets/naruto.mp4"
                muted
                autoPlay
                loop
                playsInline
                className="absolute pointer-events-none"
                style={{
                  width: "800px",
                  height: "auto",
                  top: 0,
                  left: 0,
                  transform: "translate(-50%, -50%)",
                  display: "none",
                  mixBlendMode: "screen",
                  zIndex: 20,
                }}
              />

              {/* Sasuke FX Right hand */}
              <video
                ref={sasukeRef}
                src="/assets/sasuke.mp4"
                muted
                autoPlay
                loop
                playsInline
                className="absolute pointer-events-none"
                style={{
                  width: "1200px",
                  height: "auto",
                  top: 0,
                  left: 0,
                  transform: "translate(-50%, -50%)",
                  display: "none",
                  mixBlendMode: "screen",
                  zIndex: 20,
                }}
              />

              {/* Rasengan Audio */}
              <audio ref={rasenganAudioRef} src="/assets/rasengan.mp3" loop />

              {/* Chidori Audio */}
              <audio
                ref={chidoriAudioRef}
                src="/assets/Chidori-sound-effect.mp3"
                loop
              />
            </div>

            <div
              className="glass-card rounded-xl px-6 py-4 flex flex-wrap gap-6 justify-around border-t-2"
              style={{ borderColor: "rgba(191,200,205,0.12)" }}
            >
              <div className="flex items-center gap-3">
                <Hand size={20} style={{ color: "var(--color-primary)" }} />
                <div>
                  <div
                    className="font-label-tactical text-[10px] uppercase tracking-widest"
                    style={{ color: "var(--color-on-surface-variant)" }}
                  >
                    Left Hand
                  </div>
                  <div
                    className="font-headline-md text-[14px] font-semibold"
                    style={{ color: "var(--color-on-surface)" }}
                  >
                    Rasengan · Naruto
                  </div>
                </div>
              </div>
              <div
                className="w-px self-stretch"
                style={{ background: "rgba(67,71,74,0.4)" }}
              />
              <div className="flex items-center gap-3">
                <Zap
                  size={20}
                  style={{ color: "var(--color-on-surface-variant)" }}
                />
                <div>
                  <div
                    className="font-label-tactical text-[10px] uppercase tracking-widest"
                    style={{ color: "var(--color-on-surface-variant)" }}
                  >
                    Open Hand
                  </div>
                  <div
                    className="font-headline-md text-[14px] font-semibold"
                    style={{ color: "var(--color-on-surface)" }}
                  >
                    Activates Jutsu
                  </div>
                </div>
              </div>
              <div
                className="w-px self-stretch"
                style={{ background: "rgba(67,71,74,0.4)" }}
              />
              <div className="flex items-center gap-3">
                <Hand size={20} style={{ color: "var(--color-primary)" }} />
                <div>
                  <div
                    className="font-label-tactical text-[10px] uppercase tracking-widest"
                    style={{ color: "var(--color-on-surface-variant)" }}
                  >
                    Right Hand
                  </div>
                  <div
                    className="font-headline-md text-[14px] font-semibold"
                    style={{ color: "var(--color-on-surface)" }}
                  >
                    Chidori · Sasuke
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>

        <div className="fixed bottom-8 right-8 pointer-events-none z-10 opacity-20 lg:opacity-100">
          <div
            className="w-32 h-32 border-r-2 border-b-2 relative"
            style={{ borderColor: "var(--color-primary)" }}
          >
            <div
              className="absolute bottom-0 right-0 p-2 font-label-tactical text-[9px] uppercase"
              style={{ color: "var(--color-primary)", letterSpacing: "0.3em" }}
            >
              v1.0.0
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
