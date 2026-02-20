import React, { useState } from 'react'
import './App.css'

type PageKey = 'Home' | 'Live Tracking' | 'Dashboard' | 'Docs'

function App() {
  const [activePage, setActivePage] = useState<PageKey>('Home')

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

          <section className="home-grid">
            <div className="home-upload">
              <label className="upload-dropzone">
                <input type="file" accept="video/*" />
                <div className="upload-copy">
                  <strong>Click to choose a video</strong>
                  <span>Supported: mp4, mov, avi (static demo only)</span>
                </div>
              </label>
            </div>

            <aside className="detected-panel home-detected">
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

          <div className="home-metrics-footer">
            <span>FPS:</span>
            <span>Resolution:</span>
            <span>Session</span>
          </div>
        </section>
      )
    }

    if (activePage === 'Live Tracking') {
      return (
        <section className="console-card">
          <header className="console-header">
            <div className="console-title">
              <h1>VisionTrack  Live Console</h1>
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
                <span className="live-feed-title"> <h4>Live Feed </h4></span>
              </header>

              <div className="live-feed-body">
                <div className="feed-image" />
              </div>

              <footer className="live-feed-footer">
                <div className="footer-left">
                  <span>FPS:</span>
                  <span>Resolution:</span>
                  <span>Session </span>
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
