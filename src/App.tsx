import React, { useState, useEffect, useRef } from 'react'
import * as cocoSsd from '@tensorflow-models/coco-ssd'
import '@tensorflow/tfjs'
import './App.css'

type PageKey = 'Home' | 'Live Tracking' | 'Dashboard' | 'Docs'

// Type alias for detected objects.
type DetectedObject = cocoSsd.DetectedObject

function App() {
  const [activePage, setActivePage] = useState<PageKey>('Home')

  // Object tracking state
  const [videoSource, setVideoSource] = useState<string | null>(null)
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null)
  const [isTracking, setIsTracking] = useState(false)
  const [predictions, setPredictions] = useState<DetectedObject[]>([])

  // Refs for video and canvas
  const videoRef = useRef<HTMLVideoElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const requestRef = useRef<number>()

  // 1. Initialize the Coco-SSD model on mount
  useEffect(() => {
    const loadModel = async () => {
      try {
        console.log("Loading model...")
        // Provide the default base model config to satisfy TypeScript
        const loadedModel = await cocoSsd.load({ base: 'lite_mobilenet_v2' })
        setModel(loadedModel)
        console.log("Model loaded successfully")
      } catch (err) {
        console.error("Failed to load model:", err)
      }
    }
    loadModel()
  }, [])

  // 2. Handle video upload
  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      const url = URL.createObjectURL(file)
      setVideoSource(url)
      setPredictions([]) // Clear previous predictions
    }
  }

  // 3. The detection loop
  const detectFrame = async () => {
    if (!model || !videoRef.current || !canvasRef.current) return

    const video = videoRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    // Ensure video is playing and not ended
    if (!video.paused && !video.ended && video.readyState === video.HAVE_ENOUGH_DATA) {
      // Set canvas dimensions to match video
      if (canvas.width !== video.videoWidth || canvas.height !== video.videoHeight) {
        canvas.width = video.videoWidth
        canvas.height = video.videoHeight
      }

      // Run detection
      try {
        const detectedObjs = await model.detect(video)
        setPredictions(detectedObjs)

        // Clear previous drawings
        ctx.clearRect(0, 0, canvas.width, canvas.height)

        // Draw bounding boxes for each detected object
        detectedObjs.forEach((prediction) => {
          const [x, y, width, height] = prediction.bbox
          const text = `${prediction.class} (${Math.round(prediction.score * 100)}%)`

          // Choose a color (could be more dynamic)
          const color = '#00ff00'

          // Draw Rect
          ctx.strokeStyle = color
          ctx.lineWidth = 4
          ctx.strokeRect(x, y, width, height)

          // Draw Label Background
          ctx.fillStyle = color
          ctx.font = '18px Arial'
          const textWidth = ctx.measureText(text).width
          ctx.fillRect(x, y - 24, textWidth + 8, 24)

          // Draw Text
          ctx.fillStyle = '#000000'
          ctx.fillText(text, x + 4, y - 6)
        })
      } catch (err) {
        console.error("Detection error:", err)
      }
    }

    // Always schedule the next frame as long as we haven't explicitly paused
    if (!video.paused && !video.ended) {
      requestRef.current = requestAnimationFrame(detectFrame)
    }
  }

  // Play/Pause handlers to control tracking loop
  const handlePlay = () => {
    setIsTracking(true)
    // Start the loop
    if (requestRef.current) cancelAnimationFrame(requestRef.current);
    requestRef.current = requestAnimationFrame(detectFrame)
  }

  const handlePause = () => {
    setIsTracking(false)
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current)
    }
  }

  const handleNavClick = (page: PageKey) => (event: React.MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault()
    setActivePage(page)
  }

  const renderContent = () => {
    if (activePage === 'Home') {
      return (
        <section className="console-card home-card">
          <header className="console-header">
            <div className="console-title">
              <h1>Upload Video for Tracking</h1>
            </div>
          </header>

          <section className="stats-row">
            <div className="stat-card">
              <span className="stat-label">Model Status</span>
              <span className="stat-value">{model ? "Ready" : "Loading..."}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Currently Tracking</span>
              <span className="stat-value">{isTracking ? "Active" : "Paused"}</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Detected Objects</span>
              <span className="stat-value">{predictions.length}</span>
            </div>
          </section>

          <section className="home-grid">
            <div className="home-upload" style={{ position: 'relative', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
              {!videoSource ? (
                <label className="upload-dropzone" style={{ width: '100%', height: '100%' }}>
                  <input type="file" accept="video/*" onChange={handleVideoUpload} />
                  <div className="upload-copy">
                    <strong>Click to choose a video</strong>
                    <span>Supported: mp4, mov, avi (static demo only)</span>
                  </div>
                </label>
              ) : (
                <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', justifyContent: 'center' }}>
                  <video
                    ref={videoRef}
                    src={videoSource}
                    controls
                    crossOrigin="anonymous"
                    onPlay={handlePlay}
                    onPause={handlePause}
                    onEnded={handlePause}
                    style={{ maxWidth: '100%', maxHeight: '400px', zIndex: 1 }}
                  />
                  <canvas
                    ref={canvasRef}
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: '50%',
                      transform: 'translateX(-50%)',
                      maxWidth: '100%',
                      maxHeight: '400px',
                      zIndex: 2,
                      pointerEvents: 'none' // Let clicks pass through to video controls
                    }}
                  />
                </div>
              )}
            </div>

            <aside className="detected-panel home-detected">
              <h2>Detected Objects {predictions.length > 0 && `(${predictions.length})`}</h2>
              <ul className="detected-list">
                {predictions.length === 0 ? (
                  <li style={{ padding: '1rem', color: '#888' }}>
                    No objects currently detected.
                  </li>
                ) : (
                  predictions.map((pred, idx) => (
                    <li key={idx}>
                      <div className="dot" style={{ backgroundColor: '#00ff00' }} />
                      <div className="detected-info">
                        <span className="name" style={{ textTransform: 'capitalize' }}>{pred.class}</span>
                        <span className="confidence">Confidence {(pred.score).toFixed(2)}</span>
                      </div>
                    </li>
                  ))
                )}
              </ul>
              {videoSource && (
                <div style={{ padding: '1rem', borderTop: '1px solid #333' }}>
                  <button
                    className="secondary"
                    onClick={() => {
                      setVideoSource(null)
                      setPredictions([])
                      setIsTracking(false)
                      if (requestRef.current) cancelAnimationFrame(requestRef.current)
                    }}
                    style={{ width: '100%', padding: '0.5rem', background: '#333', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                  >
                    Clear Video
                  </button>
                </div>
              )}
            </aside>
          </section>

          <div className="home-metrics-footer">
            <span>Powered by TensorFlow.js & Coco-SSD</span>
          </div>
        </section>
      )
    }

    if (activePage === 'Live Tracking') {
      return (
        <section className="console-card">
          <header className="console-header">
            <div className="console-title">
              <h1>VisionTrack Live Console</h1>
            </div>
            <div className="console-meta">
              <div className="camera-select">
                <span className="label">Camera:</span>
                <select>
                  <option>Front Gate</option>
                  <option>Entrance</option>
                  <option>Warehouse</option>
                </select>
              </div>
              <div className="mode-pill">Online</div>
            </div>
          </header>

          <section className="stats-row">
            <div className="stat-card">
              <span className="stat-label">Active Cameras</span>
              <span className="stat-value">4</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Objects Tracked</span>
              <span className="stat-value">27</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Detected Objects</span>
              <span className="stat-value">3</span>
            </div>
          </section>

          <section className="content-row">
            <div className="live-feed">
              <header className="live-feed-header">
                <span className="live-feed-title"> <h4>Live Feed</h4></span>
              </header>

              <div className="live-feed-body">
                <div className="feed-image" />
              </div>

              <footer className="live-feed-footer">
                <div className="footer-left">
                  <span>FPS:</span>
                  <span>Resolution:</span>
                  <span>Session</span>
                </div>
                <div className="footer-right">
                  <button className="secondary">Pause</button>
                  <button className="primary">Record</button>
                </div>
              </footer>
            </div>

            <aside className="detected-panel">
              <h2>Detected Objects</h2>
              <ul className="detected-list">
                <li>
                  <div className="dot car" />
                  <div className="detected-info">
                    <span className="name">Car</span>
                    <span className="confidence">Confidence 0.96</span>
                  </div>
                </li>
                <li>
                  <div className="dot person" />
                  <div className="detected-info">
                    <span className="name">Person</span>
                    <span className="confidence">Confidence 0.89</span>
                  </div>
                </li>
                <li>
                  <div className="dot bike" />
                  <div className="detected-info">
                    <span className="name">Bike</span>
                    <span className="confidence">Confidence 0.83</span>
                  </div>
                </li>
              </ul>
            </aside>
          </section>
        </section>
      )
    }

    if (activePage === 'Dashboard') {
      // Keep other pages mostly static for now
      return (
        <section className="console-card dashboard-card">
          <header className="console-header">
            <div className="console-title">
              <h1>Tracking Dashboard</h1>
            </div>
          </header>

          <section className="dashboard-metrics">
            <div className="stat-card">
              <span className="stat-label">Total Sessions Today</span>
              <span className="stat-value">18</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Average FPS</span>
              <span className="stat-value">28</span>
            </div>
            <div className="stat-card">
              <span className="stat-label">Unique Objects</span>
              <span className="stat-value">12</span>
            </div>
          </section>

          <section className="dashboard-grid">
            <div className="dashboard-panel large">
              <h2>Activity Over Time</h2>
              <div className="chart-placeholder">Static chart placeholder</div>
            </div>
            <div className="dashboard-panel">
              <h2>Top Cameras</h2>
              <ul className="simple-list">
                <li>
                  <span>Front Gate</span>
                  <span>42% of traffic</span>
                </li>
                <li>
                  <span>Warehouse</span>
                  <span>33% of traffic</span>
                </li>
                <li>
                  <span>Parking Lot</span>
                  <span>25% of traffic</span>
                </li>
              </ul>
            </div>
          </section>
        </section>
      )
    }

    return (
      <section className="console-card docs-card">
        <header className="console-header">
          <div className="console-title">
            <h1>VisionTrack Docs</h1>
          </div>
        </header>

        <div className="docs-layout">
          <aside className="docs-nav">
            <h2>Contents</h2>
            <ul>
              <li>Overview</li>
              <li>REST API</li>
              <li>Webhooks</li>
              <li>Authentication</li>
            </ul>
          </aside>

          <article className="docs-content">
            <h2>Overview</h2>
            <p>
              This static documentation page describes how an object tracking
              service could be integrated into your applications.
            </p>

            <h3>Quickstart</h3>
            <ol>
              <li>Register a camera and obtain its identifier.</li>
              <li>Send frames or RTSP stream to the processing endpoint.</li>
              <li>Consume detected objects via REST or WebSocket.</li>
            </ol>

            <h3>Sample Endpoint</h3>
            <pre className="code-block">
              POST /api/v1/track
              Authorization: Bearer &lt;token&gt;
              Content-Type: application/json
            </pre>
          </article>
        </div>
      </section>
    )
  }

  return (
    <div className="app-root">
      <header className="top-nav">
        <div className="brand">Object tracking</div>
        <nav className="nav-links">
          <a
            href="#"
            className={activePage === 'Home' ? 'active' : ''}
            onClick={handleNavClick('Home')}
          >
            Home
          </a>
          <a
            href="#"
            className={activePage === 'Live Tracking' ? 'active' : ''}
            onClick={handleNavClick('Live Tracking')}
          >
            Live Tracking
          </a>
          <a
            href="#"
            className={activePage === 'Dashboard' ? 'active' : ''}
            onClick={handleNavClick('Dashboard')}
          >
            Dashboard
          </a>
          <a
            href="#"
            className={activePage === 'Docs' ? 'active' : ''}
            onClick={handleNavClick('Docs')}
          >
            Docs
          </a>
        </nav>
      </header>

      <main className="console-wrapper">{renderContent()}</main>
    </div>
  )
}

export default App
