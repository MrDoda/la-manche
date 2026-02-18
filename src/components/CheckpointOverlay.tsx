import { DotLottieReact } from '@lottiefiles/dotlottie-react'

interface CheckpointOverlayProps {
  title: string
  message: string
  onClose: () => void
}

export default function CheckpointOverlay({ title, message, onClose }: CheckpointOverlayProps) {
  return (
    <div className="checkpoint-overlay">
      <div className="confetti-container">
        <DotLottieReact
          src="/assets/Confetti.lottie"
          loop
          autoplay
          style={{ width: '100%', height: '100%' }}
        />
      </div>
      
      <div className="checkpoint-card">
        <h2 className="checkpoint-title">🎉 {title} 🎉</h2>
        <p className="checkpoint-message">{message}</p>
        <button className="checkpoint-close" onClick={onClose}>
            Awesome!
        </button>
      </div>
    </div>
  )
}
