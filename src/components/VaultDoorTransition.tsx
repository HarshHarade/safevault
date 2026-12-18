import { AnimatePresence, motion } from 'framer-motion';

interface VaultDoorTransitionProps {
  isOpen: boolean;
}

export function VaultDoorTransition({ isOpen }: VaultDoorTransitionProps) {
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center overflow-hidden bg-[#08090D]/95 backdrop-blur-md"
          aria-live="polite"
        >
          {/* Left Blast Door */}
          <motion.div
            initial={{ x: '0%' }}
            animate={{ x: '-100%' }}
            transition={{ delay: 0.45, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-y-0 left-0 w-1/2 border-r border-[#D6B45C]/40 bg-[#111218]"
          >
            <div className="vault-grid-bg h-full w-full opacity-40" />
          </motion.div>

          {/* Right Blast Door */}
          <motion.div
            initial={{ x: '0%' }}
            animate={{ x: '100%' }}
            transition={{ delay: 0.45, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="absolute inset-y-0 right-0 w-1/2 border-l border-[#D6B45C]/40 bg-[#111218]"
          >
            <div className="vault-grid-bg h-full w-full opacity-40" />
          </motion.div>

          {/* Rotating Vault Locking Wheel */}
          <motion.div
            initial={{ scale: 0.85, opacity: 0, rotate: 0 }}
            animate={{ scale: [0.85, 1, 1.15], opacity: [0, 1, 0], rotate: 180 }}
            transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 flex flex-col items-center gap-4"
          >
            <div className="relative flex h-36 w-36 items-center justify-center rounded-full border-2 border-[#D6B45C]/70 bg-[#15161C] shadow-[0_0_50px_rgba(214,180,92,0.28)]">
              <div className="h-24 w-24 rounded-full border border-dashed border-[#D6B45C]/50" />
              <div className="absolute h-1 w-32 bg-[#D6B45C]/50" />
              <div className="absolute h-32 w-1 bg-[#D6B45C]/50" />
              <div className="absolute h-6 w-6 rounded-full border-2 border-[#D6B45C] bg-[#08090D]" />
            </div>
            <p className="font-mono-tabular text-xs tracking-[0.22em] text-[#D6B45C]">
              UNSEALING VAULT CHAMBER
            </p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
