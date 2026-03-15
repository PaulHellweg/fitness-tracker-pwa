// Web Worker for countdown timer — survives tab switches
let intervalId: ReturnType<typeof setInterval> | null = null
let remaining = 0

self.onmessage = (e: MessageEvent<{ type: string; duration?: number }>) => {
  const { type, duration } = e.data

  if (type === 'start') {
    if (intervalId !== null) {
      clearInterval(intervalId)
      intervalId = null
    }

    remaining = duration ?? 0

    // Send first tick immediately
    self.postMessage({ type: 'tick', remaining })

    if (remaining <= 0) {
      self.postMessage({ type: 'done' })
      return
    }

    intervalId = setInterval(() => {
      remaining -= 1
      self.postMessage({ type: 'tick', remaining })

      if (remaining <= 0) {
        clearInterval(intervalId!)
        intervalId = null
        self.postMessage({ type: 'done' })
      }
    }, 1000)
  } else if (type === 'stop') {
    if (intervalId !== null) {
      clearInterval(intervalId)
      intervalId = null
    }
  } else if (type === 'reset') {
    if (intervalId !== null) {
      clearInterval(intervalId)
      intervalId = null
    }
    remaining = 0
    self.postMessage({ type: 'tick', remaining: 0 })
  }
}
