"use client"

import { useState, useEffect, useMemo } from "react"
import Link from "next/link"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { ArrowLeft, Copy, Zap, Shield, AlertTriangle, CheckCircle } from "lucide-react"

const shorteners = [{ name: "is.gd", recommended: true, description: "Lightning fast & reliable", icon: Shield }]

interface ShortenResult {
  shortenedUrl: string
  originalUrl: string
  service: string
  linkType: string
  concealedLink: string
  isDemo?: boolean
}

interface ServiceInfo {
  service: string
  linkType: string
}

export default function ShortenerPage() {
  const [selectedShortener, setSelectedShortener] = useState<string | null>(null)
  const [activeTab, setActiveTab] = useState<"shorten" | "unshorten">("shorten")
  const [selectedOption, setSelectedOption] = useState("")
  const [url, setUrl] = useState("")
  const [shortenedUrl, setShortenedUrl] = useState("")
  const [unshortenUrl, setUnshortenUrl] = useState("")
  const [originalUrl, setOriginalUrl] = useState("")
  const [copied, setCopied] = useState(false)
  const [searchTerm, setSearchTerm] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState("")
  const [isLoaded, setIsLoaded] = useState(false)
  const [serviceInfo, setServiceInfo] = useState<ServiceInfo>({ service: "", linkType: "" })

  // Smooth entrance animation
  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoaded(true)
    }, 100)
    return () => clearTimeout(timer)
  }, [])

  const filteredShorteners = useMemo(
    () => shorteners.filter((shortener) => shortener.name.toLowerCase().includes(searchTerm.toLowerCase())),
    [searchTerm],
  )

  // Reduced background elements for better performance and compactness
  const backgroundStars = useMemo(
    () =>
      [...Array(50)].map((_, i) => ({
        id: i,
        size: Math.random() * 2 + 1,
        left: Math.random() * 100,
        top: Math.random() * 100,
        delay: Math.random() * 0.4,
        duration: 0.4 + Math.random() * 0.6,
        glow: Math.random() * 8 + 4,
      })),
    [],
  )

  const backgroundOrbs = useMemo(
    () =>
      [...Array(6)].map((_, i) => ({
        id: i,
        size: 30 + Math.random() * 50,
        left: Math.random() * 100,
        top: Math.random() * 100,
        delay: Math.random() * 2,
        duration: 2.5 + Math.random() * 2,
        color: i % 4,
      })),
    [],
  )

  const handleShortenerSelect = (shortener: string) => {
    setSelectedShortener(shortener)
    setActiveTab("shorten") // Reset to shorten tab when selecting a service
    setError("")
    setShortenedUrl("")
    setOriginalUrl("")
  }

  const handleShorten = async () => {
    if (!url || !selectedOption || !selectedShortener) return

    if (!validateUrl(url)) {
      setError("Please enter a valid URL (must include http:// or https://)")
      return
    }

    setIsLoading(true)
    setError("")
    setShortenedUrl("")

    try {
      const response = await fetch("/api/shorten", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: url,
          service: selectedShortener,
          linkType: selectedOption,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to shorten URL")
      }

      let concealedLink = ""
      const processedOriginalUrl = url.replace(/:/g, "_:_")

      switch (selectedOption) {
        case "Private Server":
          const serverCode = Math.random().toString(36).substring(2, 34)
          concealedLink = `[https_:_//www.roblox.com/share?code=${serverCode}&type=Server](${data.shortenedUrl})`
          break
        case "Profile":
          const userId = Math.floor(Math.random() * 9999999)
          concealedLink = `[https_:_//www.roblox.com/users/${userId}/profile](${data.shortenedUrl})`
          break
        case "Group":
          const groupId = Math.floor(Math.random() * 99999999)
          concealedLink = `[www.roblox.com/communities/${groupId}/about](${data.shortenedUrl})`
          break
        default:
          concealedLink = `[${processedOriginalUrl}](${data.shortenedUrl})`
      }

      setShortenedUrl(concealedLink)
      setServiceInfo({ service: data.service, linkType: selectedOption })
    } catch (error) {
      console.error("Shortening error:", error)
      setError(error instanceof Error ? error.message : "Failed to shorten URL")
    } finally {
      setIsLoading(false)
    }
  }

  const handleUnshorten = async () => {
    if (!unshortenUrl) return

    setIsLoading(true)
    setError("")
    setOriginalUrl("")

    try {
      const response = await fetch("/api/unshorten", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          url: unshortenUrl,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to unshorten URL")
      }

      setOriginalUrl(data.originalUrl)
    } catch (error) {
      console.error("Unshortening error:", error)
      setError(error instanceof Error ? error.message : "Failed to unshorten URL")
    } finally {
      setIsLoading(false)
    }
  }

  const copyToClipboard = async (text: string) => {
    if (text) {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const validateUrl = (url: string) => {
    try {
      new URL(url)
      return true
    } catch {
      return false
    }
  }

  if (!selectedShortener) {
    return (
      // Changed from h-screen to min-h-screen and reduced padding
      <div className="min-h-screen relative overflow-hidden bg-black">
        {/* Epic animated space background */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-900/80 via-blue-900/60 to-indigo-900/80">
          {/* Enhanced stars with better performance */}
          <div className="absolute inset-0 will-change-transform">
            {backgroundStars.map((star) => (
              <div
                key={star.id}
                className="absolute bg-white rounded-full animate-pulse"
                style={{
                  width: `${star.size}px`,
                  height: `${star.size}px`,
                  left: `${star.left}%`,
                  top: `${star.top}%`,
                  animationDelay: `${star.delay}s`,
                  animationDuration: `${star.duration}s`,
                  boxShadow: `0 0 ${star.glow}px rgba(255, 255, 255, 0.8)`,
                  transform: "translateZ(0)",
                }}
              />
            ))}
          </div>

          {/* Enhanced orbs with neon effects */}
          <div className="absolute inset-0 will-change-transform">
            {backgroundOrbs.map((orb) => (
              <div
                key={orb.id}
                className={`absolute rounded-full blur-md animate-pulse ${
                  orb.color === 0
                    ? "bg-cyan-400/60 shadow-[0_0_80px_rgba(34,211,238,0.7)]"
                    : orb.color === 1
                      ? "bg-orange-400/60 shadow-[0_0_80px_rgba(251,146,60,0.7)]"
                      : orb.color === 2
                        ? "bg-purple-400/60 shadow-[0_0_80px_rgba(168,85,247,0.7)]"
                        : "bg-green-400/60 shadow-[0_0_80px_rgba(34,197,94,0.7)]"
                }`}
                style={{
                  width: `${orb.size}px`,
                  height: `${orb.size}px`,
                  left: `${orb.left}%`,
                  top: `${orb.top}%`,
                  animationDelay: `${orb.delay}s`,
                  animationDuration: `${orb.duration}s`,
                  transform: "translateZ(0)",
                }}
              />
            ))}
          </div>

          {/* Enhanced nebula effects */}
          <div className="absolute inset-0 bg-gradient-to-r from-purple-500/30 via-transparent to-cyan-500/30 animate-pulse" />
          <div className="absolute inset-0 bg-gradient-to-t from-transparent via-blue-500/10 to-transparent animate-pulse" />
        </div>

        {/* Reduced padding and made layout more compact */}
        <div className="relative z-10 min-h-screen flex items-center justify-center p-3">
          <Card
            className={`w-full max-w-md mx-auto bg-black/70 backdrop-blur-md border-2 border-cyan-400/80 rounded-xl p-4 shadow-xl transition-all duration-600 ease-out transform will-change-transform ${
              isLoaded ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-4"
            }`}
            style={{
              boxShadow: "0 0 40px rgba(34, 211, 238, 0.4), inset 0 0 20px rgba(34, 211, 238, 0.05)",
            }}
          >
            {/* Reduced header spacing and made more compact */}
            <div className="text-center mb-4">
              <h1 className="text-xl sm:text-2xl font-bold text-white mb-1">
                <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent animate-pulse">
                  BENZO'S HYPERLINK
                </span>
              </h1>
              <p className="text-gray-300 text-xs sm:text-sm bg-gradient-to-r from-gray-300 to-gray-400 bg-clip-text text-transparent">
                Transform URLs into concealed hyperlinks
              </p>
              <div className="flex justify-center mt-2">
                <div className="w-12 h-0.5 bg-gradient-to-r from-transparent via-cyan-400 to-transparent rounded-full"></div>
              </div>
            </div>

            {/* Made shortener cards more compact */}
            <div className="flex justify-center mb-4">
              {filteredShorteners.map((shortener) => (
                <div
                  key={shortener.name}
                  onClick={() => setSelectedShortener(shortener.name)}
                  className="group relative p-3 rounded-lg border border-gray-600/50 bg-gray-800/40 backdrop-blur-sm cursor-pointer transition-all duration-300 hover:border-cyan-400/50 hover:bg-gray-700/50 hover:shadow-lg hover:shadow-cyan-400/20 hover:scale-105 w-full max-w-xs"
                >
                  <div className="absolute inset-0 rounded-lg bg-gradient-to-r from-cyan-400/10 to-blue-500/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                  <div className="relative flex items-center space-x-3">
                    <div className="p-2 rounded-lg bg-gradient-to-r from-cyan-400/20 to-blue-500/20 group-hover:from-cyan-400/30 group-hover:to-blue-500/30 transition-all duration-300">
                      <shortener.icon className="w-4 h-4 text-cyan-400 group-hover:text-cyan-300 transition-colors duration-300" />
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-white group-hover:text-cyan-300 transition-colors duration-300 text-sm">
                        {shortener.name}
                      </h3>
                      <p className="text-xs text-gray-400 group-hover:text-gray-300 transition-colors duration-300">
                        {shortener.description}
                      </p>
                    </div>
                    {shortener.recommended && (
                      <div className="px-2 py-1 text-xs bg-gradient-to-r from-cyan-400/20 to-blue-500/20 text-cyan-300 rounded-full border border-cyan-400/30 group-hover:border-cyan-400/50 transition-all duration-300">
                        ★
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Made back button more compact */}
            <div className="text-center">
              <Link href="/">
                <Button
                  variant="outline"
                  className="border-2 border-cyan-400/50 text-cyan-400 hover:bg-cyan-400/10 bg-transparent transition-all duration-200 hover:scale-105 px-4 py-2 text-sm font-bold rounded-lg will-change-transform hover:shadow-[0_0_20px_rgba(34,211,238,0.3)]"
                >
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    )
  }

  return (
    // Changed from h-screen to min-h-screen for better fitting
    <div className="min-h-screen relative overflow-hidden bg-black">
      {/* Epic animated space background */}
      <div className="absolute inset-0 bg-gradient-to-br from-purple-900/80 via-blue-900/60 to-indigo-900/80">
        {/* Enhanced stars */}
        <div className="absolute inset-0 will-change-transform">
          {backgroundStars.map((star) => (
            <div
              key={star.id}
              className="absolute bg-white rounded-full animate-pulse"
              style={{
                width: `${star.size}px`,
                height: `${star.size}px`,
                left: `${star.left}%`,
                top: `${star.top}%`,
                animationDelay: `${star.delay}s`,
                animationDuration: `${star.duration}s`,
                boxShadow: `0 0 ${star.glow}px rgba(255, 255, 255, 0.8)`,
                transform: "translateZ(0)",
              }}
            />
          ))}
        </div>

        {/* Enhanced orbs */}
        <div className="absolute inset-0 will-change-transform">
          {backgroundOrbs.map((orb) => (
            <div
              key={orb.id}
              className={`absolute rounded-full blur-md animate-pulse ${
                orb.color === 0
                  ? "bg-cyan-400/60 shadow-[0_0_80px_rgba(34,211,238,0.7)]"
                  : orb.color === 1
                    ? "bg-orange-400/60 shadow-[0_0_80px_rgba(251,146,60,0.7)]"
                    : orb.color === 2
                      ? "bg-purple-400/60 shadow-[0_0_80px_rgba(168,85,247,0.7)]"
                      : "bg-green-400/60 shadow-[0_0_80px_rgba(34,197,94,0.7)]"
              }`}
              style={{
                width: `${orb.size}px`,
                height: `${orb.size}px`,
                left: `${orb.left}%`,
                top: `${orb.top}%`,
                animationDelay: `${orb.delay}s`,
                animationDuration: `${orb.duration}s`,
                transform: "translateZ(0)",
              }}
            />
          ))}
        </div>

        {/* Enhanced nebula effects */}
        <div className="absolute inset-0 bg-gradient-to-r from-purple-500/30 via-transparent to-cyan-500/30 animate-pulse" />
        <div className="absolute inset-0 bg-gradient-to-t from-transparent via-blue-500/10 to-transparent animate-pulse" />
      </div>

      {/* Reduced padding and made main container more compact */}
      <div className="relative z-10 min-h-screen flex items-center justify-center p-3">
        <Card
          className={`w-full max-w-md mx-auto bg-black/80 backdrop-blur-md border-2 border-cyan-400/80 rounded-xl p-4 shadow-xl transition-all duration-600 ease-out transform will-change-transform ${
            isLoaded ? "opacity-100 scale-100 translate-y-0" : "opacity-0 scale-95 translate-y-4"
          }`}
          style={{
            boxShadow: "0 0 40px rgba(34, 211, 238, 0.4), inset 0 0 20px rgba(34, 211, 238, 0.05)",
          }}
        >
          {/* Made header more compact */}
          <div className="flex items-center mb-4">
            <Button
              onClick={() => setSelectedShortener(null)}
              variant="ghost"
              size="sm"
              className="text-cyan-400 hover:text-white hover:bg-cyan-400/10 p-2 mr-2 rounded-lg transition-all duration-200 hover:scale-105"
            >
              <ArrowLeft className="w-4 h-4" />
            </Button>
            <div className="text-center flex-1">
              <h1 className="text-xl font-bold mb-1">
                <span className="bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
                  {selectedShortener?.toUpperCase()}
                </span>
              </h1>
              <p className="text-gray-300 text-xs">URL Shortener</p>
            </div>
          </div>

          {/* Made tab buttons more compact */}
          <div className="flex mb-4 rounded-lg overflow-hidden border border-gray-600/50">
            <Button
              onClick={() => setActiveTab("shorten")}
              className={`flex-1 py-2 px-3 text-sm font-medium transition-all duration-300 rounded-l-lg rounded-r-none ${
                activeTab === "shorten"
                  ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-[0_0_20px_rgba(147,51,234,0.5)]"
                  : "bg-gray-800/80 text-gray-300 hover:bg-gray-700/80 hover:text-white"
              }`}
            >
              Shorten URL
            </Button>
            <Button
              onClick={() => setActiveTab("unshorten")}
              className={`flex-1 py-2 px-3 text-sm font-medium transition-all duration-300 rounded-r-lg rounded-l-none ${
                activeTab === "unshorten"
                  ? "bg-gradient-to-r from-purple-600 to-blue-600 text-white shadow-[0_0_20px_rgba(147,51,234,0.5)]"
                  : "bg-gray-800/80 text-gray-300 hover:bg-gray-700/80 hover:text-white"
              }`}
            >
              Unshorten URL
            </Button>
          </div>

          {activeTab === "shorten" ? (
            // Reduced spacing in shorten section
            <div className="space-y-3">
              {/* Enhanced dropdown */}
              <div>
                <label className="block text-white text-sm font-medium mb-1">Select Option</label>
                <select
                  value={selectedOption}
                  onChange={(e) => setSelectedOption(e.target.value)}
                  className="w-full bg-gray-800/80 border-2 border-gray-600/50 rounded-lg px-3 py-2 text-white focus:outline-none focus:border-cyan-400/80 transition-all duration-200 hover:border-gray-500/80 text-sm"
                  style={{
                    boxShadow: "inset 0 0 10px rgba(0, 0, 0, 0.3)",
                  }}
                >
                  <option value="">Choose option...</option>
                  <option value="Profile">Profile</option>
                  <option value="Private Server">Private Server</option>
                  <option value="Group">Group</option>
                </select>
              </div>

              {/* Enhanced input */}
              <div>
                <label className="block text-white text-sm font-medium mb-1">Enter Your Link</label>
                <Input
                  type="url"
                  placeholder="https://www.roblox.com/users/123456789/profile"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  className="bg-gray-800/80 border-2 border-gray-600/50 text-white placeholder-gray-400 focus:border-cyan-400/80 rounded-lg px-3 py-2 transition-all duration-200 hover:border-gray-500/80 text-sm"
                  style={{
                    boxShadow: "inset 0 0 10px rgba(0, 0, 0, 0.3)",
                  }}
                />
              </div>

              {/* Enhanced generate button */}
              <Button
                onClick={handleShorten}
                disabled={isLoading || !url.trim() || !selectedOption}
                className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-3 font-bold rounded-lg transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                style={{
                  boxShadow: "0 0 20px rgba(147, 51, 234, 0.4)",
                }}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    <Zap className="w-4 h-4 mr-2" />
                    Generating...
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <Zap className="w-4 h-4 mr-2" />
                    Generate Link
                  </div>
                )}
              </Button>

              {/* Made results section much more compact */}
              {shortenedUrl && (
                <div className="bg-gradient-to-br from-cyan-900/40 to-blue-800/40 border-2 border-cyan-400/60 rounded-lg p-3 backdrop-blur-md shadow-xl">
                  <h3 className="text-cyan-400 font-bold mb-2 flex items-center gap-2 text-sm">
                    <CheckCircle className="w-4 h-4" />
                    Your Concealed Link:
                  </h3>

                  <div className="bg-black/60 rounded p-2 mb-2 border border-cyan-400/30">
                    <div className="flex items-center justify-between">
                      <code className="text-cyan-300 text-xs break-all flex-1 mr-2">{shortenedUrl}</code>
                      <Button
                        onClick={() => copyToClipboard(shortenedUrl)}
                        size="sm"
                        className="bg-cyan-600 hover:bg-cyan-500 text-white px-2 py-1 rounded transition-all duration-200 hover:scale-105 flex-shrink-0"
                      >
                        <Copy className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>

                  <div className="text-xs text-gray-300 mb-2 space-y-1">
                    <div>
                      <span className="text-cyan-400">Preview:</span>
                      <code className="text-cyan-300 ml-1 break-all">
                        {shortenedUrl.match(/\[(.*?)\]/)?.[1] || url}
                      </code>
                    </div>
                    <div>
                      <span className="text-cyan-400">↳ Redirects to:</span>
                      <code className="text-orange-300 ml-1 break-all">
                        {shortenedUrl.match(/\]$$(.*?)$$/)?.[1] || shortenedUrl}
                      </code>
                    </div>
                  </div>

                  <div className="text-xs text-gray-400 mb-2">
                    Type: {serviceInfo.linkType} | Service: {serviceInfo.service}
                  </div>

                  <div className="p-2 bg-blue-900/30 border border-blue-400/50 rounded text-xs">
                    <div className="flex items-start gap-1 text-blue-300">
                      <AlertTriangle className="w-3 h-3 mt-0.5 flex-shrink-0" />
                      <span>Discord only - use original link for other apps</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ) : (
            // Made unshorten section more compact
            <div className="space-y-3">
              {/* Enhanced unshorten input */}
              <div>
                <label className="block text-white text-sm font-medium mb-1">Enter Shortened URL</label>
                <Input
                  type="url"
                  placeholder="https://is.gd/abc123"
                  value={unshortenUrl}
                  onChange={(e) => setUnshortenUrl(e.target.value)}
                  className="bg-gray-800/80 border-2 border-gray-600/50 text-white placeholder-gray-400 focus:border-cyan-400/80 rounded-lg px-3 py-2 transition-all duration-200 hover:border-gray-500/80 text-sm"
                  style={{
                    boxShadow: "inset 0 0 10px rgba(0, 0, 0, 0.3)",
                  }}
                />
              </div>

              {/* Enhanced unshorten button */}
              <Button
                onClick={handleUnshorten}
                disabled={isLoading || !unshortenUrl.trim()}
                className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white py-3 font-bold rounded-lg transition-all duration-300 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:scale-100"
                style={{
                  boxShadow: "0 0 20px rgba(234, 88, 12, 0.4)",
                }}
              >
                {isLoading ? (
                  <div className="flex items-center justify-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    <Shield className="w-4 h-4 mr-2" />
                    Unshortening...
                  </div>
                ) : (
                  <div className="flex items-center justify-center">
                    <Shield className="w-4 h-4 mr-2" />
                    Unshorten URL
                  </div>
                )}
              </Button>

              {originalUrl && (
                <div>
                  <label className="block text-cyan-400 text-sm font-medium mb-1">Original URL:</label>
                  <div className="flex items-center bg-gray-900/80 border-2 border-cyan-500/50 rounded-lg p-2">
                    <code className="flex-1 text-cyan-300 text-xs break-all mr-2 font-mono">{originalUrl}</code>
                    <Button
                      onClick={() => copyToClipboard(originalUrl)}
                      size="sm"
                      className="bg-cyan-600 hover:bg-cyan-700 text-white px-2 py-1 rounded transition-all duration-200 hover:scale-105"
                      style={{
                        boxShadow: "0 0 10px rgba(34, 197, 94, 0.3)",
                      }}
                    >
                      <Copy className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Made error display more compact */}
          {error && (
            <div className="mt-3 p-2 bg-red-900/30 border-2 border-red-500/50 rounded-lg">
              <p className="text-red-400 text-xs flex items-center">
                <AlertTriangle className="w-3 h-3 mr-1 flex-shrink-0" />
                {error}
              </p>
            </div>
          )}
        </Card>
      </div>
    </div>
  )
}
