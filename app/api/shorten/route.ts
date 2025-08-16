import { type NextRequest, NextResponse } from "next/server"

export async function POST(request: NextRequest) {
  try {
    const { url, service, linkType } = await request.json()

    if (!url || !service) {
      return NextResponse.json({ error: "URL and service are required" }, { status: 400 })
    }

    // Clean and validate URL format
    let cleanUrl = url.trim()
    if (!cleanUrl.startsWith("http://") && !cleanUrl.startsWith("https://")) {
      cleanUrl = "https://" + cleanUrl
    }

    try {
      new URL(cleanUrl)
    } catch {
      return NextResponse.json({ error: "Invalid URL format" }, { status: 400 })
    }

    let shortenedUrl = ""
    let actualService = service
    let errorMessage = ""

    const serviceOrder = [service.toLowerCase(), "is.gd", "tinyurl"]
    const uniqueServices = [...new Set(serviceOrder)]

    for (const currentService of uniqueServices) {
      try {
        console.log(`Trying ${currentService} with URL: ${cleanUrl}`)

        switch (currentService) {
          case "is.gd":
            shortenedUrl = await shortenWithIsGd(cleanUrl)
            actualService = "is.gd"
            break
          case "tinyurl":
            shortenedUrl = await shortenWithTinyUrl(cleanUrl)
            actualService = "tinyurl"
            break
          default:
            continue
        }

        // Validate the shortened URL
        if (shortenedUrl && shortenedUrl.startsWith("http") && shortenedUrl.length > 10) {
          console.log(`Success with ${actualService}: ${shortenedUrl}`)
          break
        }
      } catch (error) {
        console.error(`${currentService} failed:`, error)

        if (error.message === "URL_BLACKLISTED") {
          errorMessage = "This URL is blocked by the shortening service. Try a different URL or service."
        } else if (error.message === "RATE_LIMITED") {
          errorMessage = "Rate limit exceeded. Please try again in a few minutes."
        } else if (error.message === "INVALID_URL") {
          errorMessage = "The URL format is not supported by this service."
        }

        continue
      }
    }

    // If all services failed, provide helpful error message
    if (!shortenedUrl || !shortenedUrl.startsWith("http")) {
      return NextResponse.json(
        {
          error: errorMessage || "All shortening services are currently unavailable. Please try again later.",
          originalUrl: cleanUrl,
          service: "Error",
          linkType,
        },
        { status: 503 },
      )
    }

    return NextResponse.json({
      shortenedUrl,
      originalUrl: cleanUrl,
      service: actualService,
      linkType,
      isDemo: false,
    })
  } catch (error) {
    console.error("Shortening error:", error)

    return NextResponse.json(
      {
        error: "An unexpected error occurred. Please try again.",
        service: "Error",
      },
      { status: 500 },
    )
  }
}

// Helper function for making HTTP requests with better error handling
async function makeRequest(url: string, options: RequestInit, retries = 1): Promise<Response> {
  for (let i = 0; i <= retries; i++) {
    try {
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 8000) // 8 second timeout

      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      })

      clearTimeout(timeoutId)
      return response
    } catch (error) {
      console.error(`Request attempt ${i + 1} failed:`, error)
      if (i === retries) throw error
      await new Promise((resolve) => setTimeout(resolve, 1000)) // 1 second delay
    }
  }
  throw new Error("Max retries exceeded")
}

// is.gd implementation - most reliable
async function shortenWithIsGd(url: string): Promise<string> {
  const response = await makeRequest("https://is.gd/create.php", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
      "User-Agent":
        "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
      Accept: "application/json, text/plain, */*",
      Referer: "https://is.gd/",
    },
    body: new URLSearchParams({
      format: "json",
      url: url,
    }),
  })

  if (!response.ok) {
    throw new Error(`is.gd API error: ${response.status}`)
  }

  const responseText = await response.text()

  try {
    const data = JSON.parse(responseText)
    if (data.shorturl) {
      return data.shorturl
    } else if (data.errorcode) {
      if (data.errorcode === 1) {
        throw new Error("URL_BLACKLISTED")
      } else if (data.errorcode === 2) {
        throw new Error("INVALID_URL")
      } else if (data.errorcode === 3) {
        throw new Error("RATE_LIMITED")
      } else {
        throw new Error(`is.gd error: ${data.errormessage}`)
      }
    }
  } catch (jsonError) {
    // If JSON parsing fails, check if it's a plain URL
    if (responseText.includes("is.gd") && responseText.startsWith("http")) {
      return responseText.trim()
    }
  }

  throw new Error(`Invalid is.gd response: ${responseText}`)
}

async function shortenWithTinyUrl(url: string): Promise<string> {
  const tinyUrlEndpoint = `https://tinyurl.com/api-create.php?url=${encodeURIComponent(url)}`
  const tinyResponse = await makeRequest(tinyUrlEndpoint, {
    method: "GET",
    headers: {
      "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
    },
  })

  if (!tinyResponse.ok) {
    throw new Error(`TinyURL API error: ${tinyResponse.status}`)
  }

  const result = await tinyResponse.text()

  if (result.startsWith("https://tinyurl.com/") && result.length > 20) {
    return result.trim()
  }

  throw new Error("Invalid TinyURL response")
}
