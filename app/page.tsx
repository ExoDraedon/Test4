"use client"

import { useState, useEffect, useRef } from "react"
import config from "./launcher-config.json"

type SplashPhase = "enter" | "visible" | "exit" | "done"

export default function Launcher() {
  const [splashPhase, setSplashPhase] = useState<SplashPhase>("enter")
  const [showContent, setShowContent] = useState(false)
  const hasAnimated = useRef(false)
  const splashConfig = config.splashScreen || { enabled: false }

  useEffect(() => {
    if (!splashConfig.enabled || hasAnimated.current) {
      setSplashPhase("done")
      setShowContent(true)
      return
    }

    hasAnimated.current = true
    const enterDuration = splashConfig.animationDuration || 1000
    const visibleDuration = splashConfig.duration || 2000
    const exitDuration = 500

    const enterTimer = setTimeout(() => {
      setSplashPhase("visible")
    }, enterDuration)

    const exitTimer = setTimeout(() => {
      setSplashPhase("exit")
    }, enterDuration + visibleDuration)

    const doneTimer = setTimeout(() => {
      setSplashPhase("done")
      setShowContent(true)
    }, enterDuration + visibleDuration + exitDuration)

    return () => {
      clearTimeout(enterTimer)
      clearTimeout(exitTimer)
      clearTimeout(doneTimer)
    }
  }, [])

  const handleSkip = () => {
    hasAnimated.current = true
    setSplashPhase("done")
    setShowContent(true)
  }

  const handlePlay = (server: { ip: string; port?: number }) => {
    const serverUrl = server.ip + (server.port ? ":" + server.port : "")
    window.location.href = "minecraft://connect/?serverUrl=" + encodeURIComponent(serverUrl)
  }

  const getAnimationClass = () => {
    const anim = splashConfig.animation || "fadeIn"
    const exitAnim = splashConfig.exitAnimation || "fadeOut"
    
    if (splashPhase === "enter") {
      switch (anim) {
        case "scaleUp": return "animate-scaleUp"
        case "slideUp": return "animate-slideUp"
        case "bounce": return "animate-bounce"
        case "glitch": return "animate-glitchIn"
        case "tv": return "animate-tvTurnOn"
        default: return "animate-fadeIn"
      }
    }
    if (splashPhase === "exit") {
      switch (exitAnim) {
        case "scaleDown": return "animate-scaleDown"
        case "slideDown": return "animate-slideDown"
        case "glitch": return "animate-glitchOut"
        case "blur": return "animate-blurOut"
        default: return "animate-fadeOut"
      }
    }
    return ""
  }

  // Background style
  const getBackgroundStyle = () => {
    const bg = config.background || {}
    if (bg.type === "image" && bg.imageUrl) {
      return {
        backgroundImage: "url(" + bg.imageUrl + ")",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    }
    if (bg.type === "gradient" && bg.gradient) {
      const colors = bg.gradient.colors || []
      const colorStops = colors.map((c: {color: string, position: number}) => c.color + " " + c.position + "%").join(", ")
      const gradientType = bg.gradient.type === "radial" ? "radial-gradient(circle, " : "linear-gradient(" + (bg.gradient.angle || 0) + "deg, "
      return {
        background: gradientType + colorStops + ")",
      }
    }
    return {
      backgroundColor: bg.color || "#0a0a0f",
    }
  }

  // Splash Screen
  if (splashPhase !== "done" && splashConfig.enabled) {
    const splashBg = splashConfig.background || {}
    let splashBgStyle: React.CSSProperties = { backgroundColor: splashBg.color || "#000" }
    
    if (splashBg.type === "image" && splashBg.imageUrl) {
      splashBgStyle = {
        backgroundImage: "url(" + splashBg.imageUrl + ")",
        backgroundSize: "cover",
        backgroundPosition: "center",
      }
    }

    return (
      <div 
        className="fixed inset-0 flex items-center justify-center cursor-pointer z-50"
        style={splashBgStyle}
        onClick={splashConfig.skippable ? handleSkip : undefined}
      >
        {splashBg.blur && splashBg.blur > 0 && (
          <div 
            className="absolute inset-0"
            style={{
              backdropFilter: "blur(" + splashBg.blur + "px)",
              backgroundColor: "rgba(0,0,0," + ((splashBg.overlay || 0) / 100) + ")",
            }}
          />
        )}
        
        <div className={"relative z-10 text-center " + getAnimationClass()}>
          {splashConfig.logoType === "image" && splashConfig.logoUrl ? (
            <img 
              src={splashConfig.logoUrl || "/placeholder.svg"} 
              alt="Logo"
              style={{
                width: (splashConfig.logoSize || 200) + "px",
                height: "auto",
                margin: "0 auto",
              }}
            />
          ) : (
            <h1 
              style={{
                fontSize: (splashConfig.fontSize || 64) + "px",
                fontFamily: splashConfig.fontFamily || "system-ui",
                fontWeight: "bold",
                background: splashConfig.gradient?.enabled 
                  ? "linear-gradient(135deg, " + (splashConfig.gradient.from || "#fff") + ", " + (splashConfig.gradient.to || "#888") + ")"
                  : undefined,
                WebkitBackgroundClip: splashConfig.gradient?.enabled ? "text" : undefined,
                WebkitTextFillColor: splashConfig.gradient?.enabled ? "transparent" : undefined,
                color: splashConfig.gradient?.enabled ? undefined : (splashConfig.textColor || "#fff"),
                textShadow: splashConfig.glow?.enabled 
                  ? "0 0 " + (splashConfig.glow.blur || 20) + "px " + (splashConfig.glow.color || "#fff")
                  : undefined,
              }}
            >
              {splashConfig.text || "EXO"}
            </h1>
          )}
          
          {splashConfig.subtitle && (
            <p style={{
              marginTop: "16px",
              fontSize: (splashConfig.subtitleSize || 18) + "px",
              color: splashConfig.subtitleColor || "#888",
              opacity: splashPhase === "enter" ? 0 : 1,
              transition: "opacity 0.5s ease-out",
              transitionDelay: "0.3s",
            }}>
              {splashConfig.subtitle}
            </p>
          )}
        </div>
        
        {splashConfig.skippable && (
          <div className="absolute bottom-8 text-white/50 text-sm">
            Clic para saltar
          </div>
        )}
      </div>
    )
  }

  // Main Launcher
  const elements = config.elements || []
  const servers = config.servers || []
  const serversPosition = config.serversPosition || { x: 50, y: 300 }
  const serversLayout = config.serversLayout || "horizontal"
  const serverStyle = config.serverStyle || {}
  const socialLinks = config.socialLinks || {}
  const crtEffect = config.crtEffect || {}

  return (
    <div className="relative w-screen h-screen overflow-hidden" style={getBackgroundStyle()}>
      {/* Elements */}
      {elements.map((el: any) => {
        const style: React.CSSProperties = {
          position: "absolute",
          left: el.x + "px",
          top: el.y + "px",
          transform: "translate(-50%, -50%)",
          fontSize: el.fontSize ? el.fontSize + "px" : undefined,
          color: el.color || "#fff",
          fontFamily: el.fontFamily || "system-ui",
        }
        
        if (el.type === "text") {
          return (
            <div key={el.id} style={style}>
              {el.content}
            </div>
          )
        }
        
        if (el.type === "image") {
          return (
            <img 
              key={el.id}
              src={el.url || "/placeholder.svg"}
              alt=""
              style={{
                ...style,
                width: el.width ? el.width + "px" : "auto",
                height: el.height ? el.height + "px" : "auto",
                borderRadius: el.borderRadius ? el.borderRadius + "px" : undefined,
              }}
            />
          )
        }
        
        if (el.type === "button") {
          return (
            <button
              key={el.id}
              onClick={() => {
                const defaultServer = servers[0]
                if (defaultServer) handlePlay(defaultServer)
              }}
              style={{
                ...style,
                width: (el.width || 150) + "px",
                height: (el.height || 50) + "px",
                backgroundColor: el.bgColor || "#10b981",
                borderRadius: (el.borderRadius || 8) + "px",
                border: "none",
                cursor: "pointer",
                fontWeight: "bold",
                transition: "all 0.2s ease",
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = "translate(-50%, -50%) scale(1.05)"
                e.currentTarget.style.boxShadow = "0 0 20px " + (el.bgColor || "#10b981") + "80"
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = "translate(-50%, -50%) scale(1)"
                e.currentTarget.style.boxShadow = "none"
              }}
            >
              {el.content || "JUGAR"}
            </button>
          )
        }
        
        return null
      })}

      {/* Servers */}
      <div 
        style={{
          position: "absolute",
          left: serversPosition.x + "px",
          top: serversPosition.y + "px",
          display: "flex",
          flexDirection: serversLayout === "vertical" ? "column" : "row",
          gap: "12px",
        }}
      >
        {servers.map((server: any, index: number) => (
          <button
            key={index}
            onClick={() => handlePlay(server)}
            style={{
              padding: "12px 24px",
              backgroundColor: serverStyle.glass ? "rgba(255,255,255,0.1)" : (serverStyle.bgColor || "#1a1a2e"),
              backdropFilter: serverStyle.glass ? "blur(10px)" : undefined,
              borderRadius: serverStyle.shape === "circle" ? "50%" : (serverStyle.shape === "square" ? "0" : "12px"),
              border: serverStyle.borderColor ? ("2px solid " + serverStyle.borderColor) : "1px solid rgba(255,255,255,0.1)",
              color: "#fff",
              cursor: "pointer",
              transition: "all 0.2s ease",
              minWidth: serverStyle.shape === "circle" ? "60px" : "120px",
              minHeight: serverStyle.shape === "circle" ? "60px" : undefined,
            }}
          >
            {serverStyle.showImage && server.imageUrl && (
              <img src={server.imageUrl || "/placeholder.svg"} alt="" style={{ width: "32px", height: "32px", marginBottom: "8px" }} />
            )}
            {serverStyle.showNames !== false && <span>{server.name}</span>}
          </button>
        ))}
      </div>

      {/* Social Links */}
      {socialLinks.enabled && (
        <div 
          style={{
            position: "absolute",
            [socialLinks.position?.includes("top") ? "top" : "bottom"]: "20px",
            [socialLinks.position?.includes("left") ? "left" : "right"]: "20px",
            display: "flex",
            gap: "12px",
          }}
        >
          {socialLinks.discord && (
            <a href={socialLinks.discord} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M20.317 4.37a19.791 19.791 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.864-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.736 19.736 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028 14.09 14.09 0 0 0 1.226-1.994.076.076 0 0 0-.041-.106 13.107 13.107 0 0 1-1.872-.892.077.077 0 0 1-.008-.128 10.2 10.2 0 0 0 .372-.292.074.074 0 0 1 .077-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.01c.12.098.246.198.373.292a.077.077 0 0 1-.006.127 12.299 12.299 0 0 1-1.873.892.077.077 0 0 0-.041.107c.36.698.772 1.362 1.225 1.993a.076.076 0 0 0 .084.028 19.839 19.839 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03z"/></svg>
            </a>
          )}
          {socialLinks.youtube && (
            <a href={socialLinks.youtube} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
            </a>
          )}
          {socialLinks.twitter && (
            <a href={socialLinks.twitter} target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors">
              <svg className="w-5 h-5 text-white" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
            </a>
          )}
        </div>
      )}

      {/* CRT Effect Overlay */}
      {crtEffect.enabled && (
        <>
          {crtEffect.scanlines && (
            <div 
              className="absolute inset-0 pointer-events-none z-40"
              style={{
                background: "repeating-linear-gradient(0deg, rgba(0,0,0,0.1) 0px, rgba(0,0,0,0.1) 1px, transparent 1px, transparent 2px)",
                opacity: (crtEffect.scanlinesIntensity || 30) / 100,
              }}
            />
          )}
          {crtEffect.vignette && (
            <div 
              className="absolute inset-0 pointer-events-none z-40"
              style={{
                background: "radial-gradient(ellipse at center, transparent 0%, rgba(0,0,0," + ((crtEffect.vignetteIntensity || 50) / 100) + ") 100%)",
              }}
            />
          )}
        </>
      )}

      {/* Watermark */}
      <div className="absolute bottom-2 right-2 text-white/30 text-xs pointer-events-none z-50">
        Creado con EXO Launcher Creator
      </div>
    </div>
  )
}
