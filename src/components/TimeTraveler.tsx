import { useState, useEffect, useRef } from 'react'

type TravelOption = 'future' | 'past' | 'another' | null

// Generate random stars for background
const generateStars = (count: number) => {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 15,
    duration: 8 + Math.random() * 10,
  }))
}

const loadingMessages = [
  'Loading... Please wait',
  'Checking Weather.....',
  'Taking bath',
  'packing food',
  'Calling Nasa API\'s',
  'Checking Possibilities',
  'Call rejected',
  '69 calls from Elon bhai',
  '2026 me tho Duniyaa Katham haii!'
]

const TimeTraveler = () => {
  const [selectedOption, setSelectedOption] = useState<TravelOption>(null)
  const [year, setYear] = useState('')
  const [isTraveling, setIsTraveling] = useState(false)
  const [loadingMessageIndex, setLoadingMessageIndex] = useState(0)
  const [showFutureMessage, setShowFutureMessage] = useState(false)
  const audioRef = useRef<HTMLAudioElement>(null)
  const backgroundAudioRef = useRef<HTMLAudioElement>(null)
  const stars = generateStars(50)

  const handleButtonClick = (option: TravelOption) => {
    if (option === 'past' || option === 'another') {
      // Show message and redirect to future
      setShowFutureMessage(true)
      setTimeout(() => {
        setShowFutureMessage(false)
        setSelectedOption('future')
        setYear('')
        setIsTraveling(false)
        setLoadingMessageIndex(0)
        if (audioRef.current) {
          audioRef.current.pause()
          audioRef.current.currentTime = 0
        }
        if (backgroundAudioRef.current) {
          backgroundAudioRef.current.pause()
          backgroundAudioRef.current.currentTime = 0
        }
      }, 2000) // Show message for 2 seconds
    } else {
      setSelectedOption(option)
      setYear('')
      setIsTraveling(false)
      setLoadingMessageIndex(0)
      if (audioRef.current) {
        audioRef.current.pause()
        audioRef.current.currentTime = 0
      }
      if (backgroundAudioRef.current) {
        backgroundAudioRef.current.pause()
        backgroundAudioRef.current.currentTime = 0
      }
    }
  }

  const handleTravel = () => {
    if (year.trim()) {
      setIsTraveling(true)
      setLoadingMessageIndex(0)
      // Start background audio
      if (backgroundAudioRef.current) {
        backgroundAudioRef.current.currentTime = 0
        backgroundAudioRef.current.play().catch((error) => {
          console.error('Error playing background audio:', error)
        })
      }
    }
  }

  // Handle loading message sequence
  useEffect(() => {
    if (!isTraveling) return

    if (loadingMessageIndex < loadingMessages.length - 1) {
      const timer = setTimeout(() => {
        setLoadingMessageIndex(prev => prev + 1)
      }, 1500) // Show each message for 1.5 seconds

      return () => clearTimeout(timer)
    } else if (loadingMessageIndex === loadingMessages.length - 1) {
      // Final message - stop background audio and play final audio
      if (backgroundAudioRef.current) {
        backgroundAudioRef.current.pause()
        backgroundAudioRef.current.currentTime = 0
      }
      
      // Play final audio (last 4 seconds)
      if (audioRef.current) {
        const audio = audioRef.current
        
        // Ensure metadata is loaded
        if (audio.readyState >= 1) {
          // Metadata loaded, seek to last 4 seconds
          const duration = audio.duration
          if (duration && !isNaN(duration) && duration > 4) {
            audio.currentTime = duration - 4
          }
          audio.play().catch((error) => {
            console.error('Error playing audio:', error)
          })
        } else {
          // Wait for metadata to load
          const handleLoadedMetadata = () => {
            const duration = audio.duration
            if (duration && !isNaN(duration) && duration > 4) {
              audio.currentTime = duration - 4
            }
            audio.play().catch((error) => {
              console.error('Error playing audio:', error)
            })
            audio.removeEventListener('loadedmetadata', handleLoadedMetadata)
          }
          audio.addEventListener('loadedmetadata', handleLoadedMetadata)
          
          // Load the audio if not already loading
          if (audio.readyState === 0) {
            audio.load()
          }
        }
      }

      // After audio and final message display, reset everything
      const timer = setTimeout(() => {
        setIsTraveling(false)
        setLoadingMessageIndex(0)
        // Reset form after travel
        setSelectedOption(null)
        setYear('')
        if (audioRef.current) {
          audioRef.current.pause()
          audioRef.current.currentTime = 0
        }
        if (backgroundAudioRef.current) {
          backgroundAudioRef.current.pause()
          backgroundAudioRef.current.currentTime = 0
        }
      }, 5000) // Show final message for 5 seconds (includes ~4 seconds of audio)

      return () => clearTimeout(timer)
    }
  }, [isTraveling, loadingMessageIndex])

  // Stop background audio when traveling stops
  useEffect(() => {
    if (!isTraveling && backgroundAudioRef.current) {
      backgroundAudioRef.current.pause()
      backgroundAudioRef.current.currentTime = 0
    }
  }, [isTraveling])

  return (
    <div className="min-h-screen bg-black text-white flex flex-col items-center justify-center relative overflow-hidden">
      {/* Animated Background */}
      <div className="particle-bg">
        {stars.map((star) => (
          <div
            key={star.id}
            className="star"
            style={{
              left: `${star.left}%`,
              animationDelay: `${star.delay}s`,
              animationDuration: `${star.duration}s`,
            }}
          />
        ))}
      </div>

      {/* Animated Time Rings */}
      <div className="time-ring time-ring-1"></div>
      <div className="time-ring time-ring-2"></div>
      <div className="time-ring time-ring-3"></div>

      {/* Background Audio - Loops during loading */}
      <audio
        ref={backgroundAudioRef}
        src="/background-audio.mp3"
        preload="auto"
        loop
        style={{ display: 'none' }}
      />
      
      {/* Final Audio Element */}
      <audio
        ref={audioRef}
        src="/videoplayback.mp4"
        preload="auto"
        style={{ display: 'none' }}
      />

      {/* Future Message Overlay */}
      {showFutureMessage && (
        <div className="loading-overlay fixed inset-0 flex items-center justify-center z-50 p-4">
          <div className="loading-box hacker-terminal rounded-lg p-4 md:p-8 w-full max-w-[450px] relative mx-4">
            <div className="absolute top-2 left-2 text-[10px] md:text-xs text-green-400/50 font-mono">
              [SYSTEM] {new Date().toLocaleTimeString()}
            </div>
            <div className="absolute top-2 right-2 text-[10px] md:text-xs text-green-400/50 font-mono">
              REDIRECTING...
            </div>
            <p className="text-base md:text-xl lg:text-2xl font-mono text-center mt-6 md:mt-8 text-green-400 px-2 break-words" style={{ textShadow: '0 0 5px rgba(0, 255, 0, 0.8)' }}>
              {'> naa let\'s go future come on'}
            </p>
            <div className="absolute bottom-2 left-2 text-[10px] md:text-xs text-green-400/30 font-mono hidden md:block">
              {'_'.repeat(50)}
            </div>
            <div className="absolute bottom-2 left-2 text-[10px] text-green-400/30 font-mono md:hidden">
              {'_'.repeat(30)}
            </div>
          </div>
        </div>
      )}

      {/* Loading Overlay - Hacker Style */}
      {isTraveling && (
        <div className="loading-overlay fixed inset-0 flex items-center justify-center z-50 p-4">
          <div className={`loading-box hacker-terminal rounded-lg p-4 md:p-8 w-full max-w-[400px] relative mx-4 ${
            loadingMessages[loadingMessageIndex] === 'Call rejected' ? 'alert-box' : ''
          }`}>
            <div className="absolute top-2 left-2 text-[10px] md:text-xs text-green-400/50 font-mono">
              [SYSTEM] {new Date().toLocaleTimeString()}
            </div>
            <div className="absolute top-2 right-2 text-[10px] md:text-xs text-green-400/50 font-mono">
              PROCESSING...
            </div>
            <p className={`text-base md:text-xl lg:text-2xl font-mono text-center mt-6 md:mt-8 px-2 break-words ${
              loadingMessages[loadingMessageIndex] === 'Call rejected' 
                ? 'alert-message' 
                : 'text-green-400'
            }`} style={{ textShadow: loadingMessages[loadingMessageIndex] === 'Call rejected' ? '0 0 10px rgba(239, 68, 68, 0.8)' : '0 0 5px rgba(0, 255, 0, 0.8)' }}>
              {'> ' + loadingMessages[loadingMessageIndex]}
            </p>
            <div className="absolute bottom-2 left-2 text-[10px] md:text-xs text-green-400/30 font-mono hidden md:block">
              {'_'.repeat(50)}
            </div>
            <div className="absolute bottom-2 left-2 text-[10px] text-green-400/30 font-mono md:hidden">
              {'_'.repeat(30)}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="flex flex-col items-center relative z-10 px-4 w-full">
        {/* Terminal Header - Hidden on mobile */}
        <div className="hidden md:block absolute top-4 left-4 text-xs text-green-400/50 font-mono">
          [SYSTEM] v2.0.26 | STATUS: ONLINE
        </div>
        <div className="hidden md:block absolute top-4 right-4 text-xs text-green-400/50 font-mono">
          USER: admin@timetravel.local
        </div>
        {/* Mobile Header */}
        <div className="md:hidden absolute top-2 left-2 text-[10px] text-green-400/50 font-mono">
          [SYSTEM] ONLINE
        </div>

        {/* Main Title - Hacker Style */}
        <div className="text-center mb-8 md:mb-12 animate-float mt-12 md:mt-16 w-full max-w-full">
          <div className="mb-2 text-green-400/50 text-xs md:text-sm font-mono">
            {'$ ./init_timetravel.sh'}
          </div>
          <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-7xl font-bold mb-2 md:mb-4 tracking-wider text-green-400 font-mono px-2 break-words" style={{ textShadow: '0 0 10px rgba(0, 255, 0, 0.8)' }}>
            TIME_TRAVELER
          </h1>
          <div className="h-px w-48 md:w-64 bg-green-400/30 mx-auto mb-2 md:mb-4"></div>
          <h2 className="text-xl sm:text-2xl md:text-3xl lg:text-5xl font-bold text-green-400 font-mono tracking-widest px-2 break-words" style={{ textShadow: '0 0 10px rgba(0, 255, 0, 0.8)' }}>
            [MACHINE]
          </h2>
          <div className="mt-2 text-green-400/50 text-[10px] md:text-xs font-mono px-4">
            {'> Initializing quantum field generators...'}
          </div>
        </div>

        {/* Subtitle - Hacker Style */}
        <h4 className="text-base sm:text-lg md:text-xl lg:text-3xl mb-8 md:mb-12 text-green-400 font-mono tracking-wide px-4 text-center" style={{ textShadow: '0 0 5px rgba(0, 255, 0, 0.8)' }}>
          {'> Kaha Jana hai ?'}
        </h4>

        {/* Travel Option Buttons - Hacker Style */}
        <div className="flex flex-col sm:flex-row flex-wrap gap-3 sm:gap-4 md:gap-6 items-center justify-center mb-8 md:mb-12 w-full px-4">
          <button
            onClick={() => handleButtonClick('future')}
            className={`hacker-btn px-6 py-3 md:px-8 md:py-4 rounded-lg text-sm sm:text-base md:text-lg lg:text-xl font-bold w-full sm:w-auto min-w-[140px] ${
              selectedOption === 'future' ? 'selected' : ''
            }`}
          >
            {'→ FUTURE'}
          </button>
          <button
            onClick={() => handleButtonClick('past')}
            className={`hacker-btn px-6 py-3 md:px-8 md:py-4 rounded-lg text-sm sm:text-base md:text-lg lg:text-xl font-bold w-full sm:w-auto min-w-[140px] ${
              selectedOption === 'past' ? 'selected' : ''
            }`}
          >
            {'← PAST'}
          </button>
          <button
            onClick={() => handleButtonClick('another')}
            className={`hacker-btn px-6 py-3 md:px-8 md:py-4 rounded-lg text-sm sm:text-base md:text-lg lg:text-xl font-bold w-full sm:w-auto min-w-[140px] ${
              selectedOption === 'another' ? 'selected' : ''
            }`}
          >
            {'∞ ANOTHER'}
          </button>
        </div>

        {/* Year Input Section - Hacker Style */}
        {selectedOption && (
          <div className="flex flex-col items-center relative mt-4 md:mt-8 animate-float w-full max-w-md px-4">
            <div className="relative mb-6 md:mb-8 w-full">
              <div className="hacker-input-box rounded-lg p-4 md:p-6 border-2 w-full">
                <div className="mb-2 md:mb-3 text-green-400/70 text-[10px] md:text-xs font-mono">
                  {'[INPUT] Year selection required'}
                </div>
                <label className="block text-green-400 text-xs md:text-sm font-bold mb-2 tracking-wider uppercase font-mono">
                  {'> Enter Year:'}
                </label>
                <input
                  id="input"
                  type="number"
                  placeholder="2026..."
                  value={year}
                  onChange={(e) => setYear(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleTravel()
                    }
                  }}
                  className="hacker-input w-full px-3 md:px-4 py-2 md:py-3 rounded-lg text-lg md:text-2xl font-bold text-center font-mono"
                  autoFocus
                />
                <div className="mt-2 text-[10px] md:text-xs text-green-400/50 text-center font-mono">
                  {'[Press Enter to execute]'}
                </div>
              </div>
            </div>

            <button
              id="newbtn"
              onClick={handleTravel}
              disabled={isTraveling || !year.trim()}
              className="hacker-travel-btn px-8 py-3 md:px-12 md:py-4 rounded-lg text-base md:text-xl font-bold uppercase tracking-wider disabled:opacity-50 disabled:cursor-not-allowed relative z-10 w-full sm:w-auto"
            >
              {isTraveling ? 'TRAVELING...' : 'EXECUTE_TRAVEL'}
            </button>
          </div>
        )}

        {/* Decorative Elements - Hacker Style */}
        {!selectedOption && (
          <div className="mt-8 md:mt-16 text-center px-4">
            <div className="text-green-400/30 text-xs md:text-sm tracking-widest font-mono">
              {'[> SELECT YOUR DESTINATION <]'}
            </div>
            <div className="mt-2 md:mt-4 text-green-400/20 text-[10px] md:text-xs font-mono">
              {'[Status: Awaiting user input]'}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default TimeTraveler

