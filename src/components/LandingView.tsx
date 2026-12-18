import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Clock, Database, SearchCheck, ShieldAlert } from 'lucide-react';
import vaultDoorHeroImg from '../assets/images/vault_door_hero_1797569630618.jpg';
import vaultSurveillanceImg from '../assets/images/vault_surveillance_room_1797569631741.jpg';

interface LandingViewProps {
  onInitiateInvestigation: () => void;
  onRunSampleDirectly: () => void;
}

export function LandingView({
  onInitiateInvestigation,
  onRunSampleDirectly,
}: LandingViewProps) {
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [briefingImgFailed, setBriefingImgFailed] = useState(false);

  return (
    <main className="relative z-10">
      {/* HERO SECTION */}
      <section className="relative mx-auto max-w-[1380px] px-6 pb-20 pt-10 lg:pb-28 lg:pt-14">
        <div className="relative overflow-hidden border border-[#D6B45C]/25 bg-[#15161C]/80">
          {/* Background Vault Door Asset with Measured Contrast Scrim */}
          <div className="absolute inset-0">
            {!heroImgFailed ? (
              <img
                src={vaultDoorHeroImg}
                alt="High-security underground bank vault door with golden rim lighting and laser security beams"
                referrerPolicy="no-referrer"
                onError={() => setHeroImgFailed(true)}
                className="h-full w-full object-cover object-center opacity-55"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-[#15161C] via-[#0B0C11] to-[#1D1810]" />
            )}
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(8,9,13,0.95) 0%, rgba(8,9,13,0.82) 52%, rgba(8,9,13,0.48) 100%)',
              }}
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-transparent to-[#08090D]/60" />
          </div>

          {/* Subtle horizontal red laser sweep inside hero frame */}
          <div
            aria-hidden="true"
            className="animate-scan-line pointer-events-none absolute inset-x-0 top-0 h-[1px] bg-gradient-to-r from-transparent via-[#E34B4B]/65 to-transparent"
          />

          <div className="relative z-10 grid items-center gap-12 px-8 py-16 lg:grid-cols-12 lg:px-14 lg:py-24">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7"
            >
              {/* Unboxed clean metadata line */}
              <div className="mb-5 flex flex-wrap items-center gap-2.5 font-mono-tabular text-xs tracking-widest text-[#D6B45C]">
                <span>SUREGUARD</span>
                <span aria-hidden="true" className="text-[#A5A3A0]">
                  /
                </span>
                <span>TRACK 01: DEFENSE</span>
                <span aria-hidden="true" className="text-[#A5A3A0]">
                  ·
                </span>
                <span className="text-[#A5A3A0]">CYBER DEFENSE &amp; DIGITAL FORENSICS</span>
              </div>

              <h1
                className="font-display font-extrabold tracking-[0.06em] text-[#F2F0E9]"
                style={{ fontSize: 'clamp(2.65rem, 5.2vw, 4.5rem)', lineHeight: 1.05, textWrap: 'balance' }}
              >
                VAULTGUARD
              </h1>

              <p className="mt-3 text-base font-medium tracking-wide text-[#D6B45C] sm:text-lg">
                Cyber Defense &amp; Digital Forensics Command Center
              </p>

              <p className="mt-6 max-w-xl text-base leading-relaxed text-[#F2F0E9]/85 sm:text-lg">
                Unravel a tangled server log. Detect intruders, rebuild the attack timeline and show
                which vault rooms are compromised.
              </p>

              <div className="mt-9 flex flex-wrap items-center gap-5">
                <button
                  type="button"
                  onClick={onInitiateInvestigation}
                  className="group inline-flex items-center gap-3 border border-[#D6B45C] bg-[#D6B45C] px-7 py-3.5 text-sm font-bold tracking-wider text-[#08090D] transition-all duration-200 hover:bg-[#e5c673] hover:shadow-[0_0_28px_rgba(214,180,92,0.45)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B45C] focus-visible:ring-offset-2 focus-visible:ring-offset-[#08090D]"
                >
                  <span>Initiate Investigation</span>
                  <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-1" />
                </button>

                <button
                  type="button"
                  onClick={onRunSampleDirectly}
                  className="inline-flex items-center gap-2 border border-[#F2F0E9]/20 bg-[#08090D]/70 px-5 py-3.5 text-sm font-medium text-[#F2F0E9] transition-colors hover:border-[#D6B45C]/60 hover:text-[#D6B45C] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B45C]"
                >
                  <Database className="h-4 w-4 text-[#D6B45C]" />
                  <span>Load 500-Row Sample Log</span>
                </button>
              </div>
            </motion.div>

            {/* Right Column: Tactical Vault Sectors Preview Summary */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <div className="border border-[#D6B45C]/25 bg-[#08090D]/80 p-6 backdrop-blur-md">
                <div className="flex items-center justify-between border-b border-[#F2F0E9]/10 pb-3.5">
                  <span className="font-mono-tabular text-xs tracking-wider text-[#D6B45C]">
                    MONITORED VAULT SECTORS
                  </span>
                  <span className="font-mono-tabular text-xs text-[#A5A3A0]">6 CHAMBERS</span>
                </div>

                <dl className="mt-4 divide-y divide-[#F2F0E9]/8 font-mono-tabular text-xs">
                  {[
                    { code: 'SEC-01', name: 'Main Security Room', scope: 'Perimeter & CCTV' },
                    { code: 'SEC-02', name: 'Authentication Chamber', scope: 'SSO & Root Custody' },
                    { code: 'SEC-03', name: 'Data Storage Vault', scope: 'Cold Archives' },
                    { code: 'SEC-04', name: 'Network Control Room', scope: 'BGP & Firewall Plane' },
                    { code: 'SEC-05', name: 'Financial Records Room', scope: 'Reserve & SWIFT' },
                    { code: 'SEC-06', name: 'Central Command Room', scope: 'Audit Integrity' },
                  ].map((sector) => (
                    <div key={sector.code} className="flex items-center justify-between py-2.5">
                      <dt className="flex items-center gap-3 text-[#F2F0E9]">
                        <span className="text-[#D6B45C]">{sector.code}</span>
                        <span>{sector.name}</span>
                      </dt>
                      <dd className="text-[#A5A3A0]">{sector.scope}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* MISSION BRIEFING SECTION */}
      <section
        id="mission-briefing"
        className="mx-auto max-w-[1380px] px-6 pb-20 lg:pb-24"
      >
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-[#D6B45C]/20 pb-5">
          <div>
            <p className="font-mono-tabular text-xs tracking-widest text-[#D6B45C]">
              FORENSIC DIRECTIVE
            </p>
            <h2 className="mt-1.5 font-display text-2xl font-bold tracking-wide text-[#F2F0E9] sm:text-3xl">
              Inspect Mission &amp; Clues
            </h2>
          </div>
          <p className="text-sm text-[#A5A3A0]">
            Ingest raw telemetry · Isolate intrusion vectors · Reconstruct heist sequence
          </p>
        </div>

        {/* Translucent Mission Panel with Surveillance Room Photography */}
        <div className="grid items-stretch gap-6 lg:grid-cols-12">
          <div className="flex flex-col justify-between border border-[#D6B45C]/30 bg-[#15161C]/85 p-8 backdrop-blur-md lg:col-span-7">
            <div>
              <div className="flex items-center gap-2.5 font-mono-tabular text-xs tracking-widest text-[#D6B45C]">
                <ShieldAlert className="h-4 w-4" />
                <span>YOUR MISSION</span>
              </div>

              <blockquote className="mt-5 text-lg leading-relaxed text-[#F2F0E9] sm:text-xl">
                “Build a Digital Heist Forensics Dashboard that ingests CSV or JSON server/network
                logs, detects suspicious patterns, reconstructs a step-by-step attack timeline and
                generates a Threat Heat Score with a visual map of compromised vault rooms.”
              </blockquote>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-6 border-t border-[#F2F0E9]/10 pt-6">
              <div>
                <p className="font-mono-tabular text-xl font-bold text-[#F2F0E9]">CSV / JSON</p>
                <p className="mt-1 text-xs text-[#A5A3A0]">Multi-format log parser</p>
              </div>
              <div>
                <p className="font-mono-tabular text-xl font-bold text-[#D6B45C]">0 – 100</p>
                <p className="mt-1 text-xs text-[#A5A3A0]">Calibrated Threat Heat Score</p>
              </div>
              <div>
                <p className="font-mono-tabular text-xl font-bold text-[#55C98A]">6 Rooms</p>
                <p className="mt-1 text-xs text-[#A5A3A0]">Interactive vault blueprint</p>
              </div>
            </div>
          </div>

          <div className="relative min-h-[260px] overflow-hidden border border-[#D6B45C]/25 bg-[#15161C] lg:col-span-5">
            {!briefingImgFailed ? (
              <img
                src={vaultSurveillanceImg}
                alt="Subterranean cyber forensics surveillance room with server racks and red laser perimeter"
                referrerPolicy="no-referrer"
                onError={() => setBriefingImgFailed(true)}
                className="h-full w-full object-cover opacity-80"
              />
            ) : (
              <div className="h-full w-full bg-gradient-to-br from-[#15161C] to-[#08090D]" />
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#08090D] via-[#08090D]/25 to-transparent" />
            <div className="absolute bottom-5 left-6 right-6">
              <p className="font-mono-tabular text-xs tracking-wider text-[#D6B45C]">
                SUREGUARD OPERATIONS WING
              </p>
              <p className="mt-1 text-sm text-[#F2F0E9]/90">
                Real-time anomaly correlation across authentication, network, and ledger pipelines.
              </p>
            </div>
          </div>
        </div>

        {/* STARTER CLUES */}
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {/* Clue 1 */}
          <article className="group flex flex-col justify-between border border-[#D6B45C]/25 bg-[#15161C]/80 p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D6B45C]/70">
            <div>
              <div className="flex items-center justify-between font-mono-tabular text-xs text-[#D6B45C]">
                <span>CLUE 01</span>
                <SearchCheck className="h-4 w-4 opacity-80 transition-opacity group-hover:opacity-100" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold tracking-wide text-[#F2F0E9]">
                Spot the Thief
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A5A3A0]">
                Look for timestamp and IP anomalies, such as 10+ failed logins in 60 seconds
                followed by a success.
              </p>
            </div>
            <p className="mt-6 border-t border-[#F2F0E9]/10 pt-4 font-mono-tabular text-xs text-[#D6B45C]/90">
              Pattern: Velocity Burst &rarr; Credential Breach
            </p>
          </article>

          {/* Clue 2 */}
          <article className="group flex flex-col justify-between border border-[#D6B45C]/25 bg-[#15161C]/80 p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D6B45C]/70">
            <div>
              <div className="flex items-center justify-between font-mono-tabular text-xs text-[#D6B45C]">
                <span>CLUE 02</span>
                <Clock className="h-4 w-4 opacity-80 transition-opacity group-hover:opacity-100" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold tracking-wide text-[#F2F0E9]">
                Rebuild the Timeline
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A5A3A0]">
                Sort flagged events by time and group by session or IP: reconnaissance &rarr; breach
                &rarr; loot.
              </p>
            </div>
            <p className="mt-6 border-t border-[#F2F0E9]/10 pt-4 font-mono-tabular text-xs text-[#D6B45C]/90">
              Sequence: Recon &rarr; Breach &rarr; Exfiltration
            </p>
          </article>

          {/* Clue 3 */}
          <article className="group flex flex-col justify-between border border-[#D6B45C]/35 bg-[#15161C]/90 p-7 transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D6B45C]">
            <div>
              <div className="flex items-center justify-between font-mono-tabular text-xs text-[#D6B45C]">
                <span>CLUE 03</span>
                <Database className="h-4 w-4 opacity-80 transition-opacity group-hover:opacity-100" />
              </div>
              <h3 className="mt-4 font-display text-lg font-bold tracking-wide text-[#F2F0E9]">
                Give Them a Test
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-[#A5A3A0]">
                A one-click sample log with 500 dummy rows helps evaluators try your detector
                immediately.
              </p>
            </div>
            <button
              type="button"
              onClick={onRunSampleDirectly}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 border border-[#D6B45C]/50 bg-[#D6B45C]/10 px-4 py-2.5 text-xs font-semibold tracking-wider text-[#D6B45C] transition-colors hover:bg-[#D6B45C] hover:text-[#08090D] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D6B45C]"
            >
              <span>Run 500-Row Sample Detector</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </article>
        </div>
      </section>

      {/* QUIET FOOTER */}
      <footer className="border-t border-[#D6B45C]/15 bg-[#08090D]/90">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-4 px-6 py-6 text-xs text-[#A5A3A0]">
          <p className="font-mono-tabular">SUREGUARD · VAULTGUARD DIGITAL FORENSICS</p>
          <p>High-Security Server Telemetry &amp; Intrusion Reconstruction</p>
        </div>
      </footer>
    </main>
  );
}
