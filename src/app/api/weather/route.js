const WEATHER_API_URL = "https://api.weatherapi.com/v1/forecast.json";

export async function GET(request) {
  const location = new URL(request.url).searchParams.get("location")?.trim();

  if (!location || location.length > 100) {
    return Response.json(
      { error: "Enter a city, postcode, or coordinates to get the forecast." },
      { status: 400 },
    );
  }

  const apiKey = process.env.WEATHER_API_KEY || process.env.weather_api_key;
  if (!apiKey) {
    return Response.json(
      { error: "Weather service is not configured. Add a WeatherAPI.com key to .env.local." },
      { status: 503 },
    );
  }

  const params = new URLSearchParams({
    key: apiKey,
    q: location,
    days: "3",
    aqi: "no",
    alerts: "no",
  });

  try {
    const response = await fetch(`${WEATHER_API_URL}?${params}`, {
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const data = await response.json();

    if (!response.ok || data.error) {
      const notFound = data.error?.code === 1006;
      return Response.json(
        {
          error: notFound
            ? "We couldn't find that place. Try another city or postcode."
            : "The weather service could not complete the request. Check the API key and try again.",
        },
        { status: notFound ? 404 : response.status >= 500 ? 502 : 400 },
      );
    }

    return Response.json(data);
  } catch (error) {
    if (error?.name === "TimeoutError") {
      return Response.json(
        { error: "The weather service took too long to respond. Please try again." },
        { status: 504 },
      );
    }

    console.error("Weather provider request failed.");
    return Response.json(
      { error: "Weather data is temporarily unavailable. Please try again." },
      { status: 502 },
    );
  }
}
