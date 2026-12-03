

"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";

const DEFAULT_LOCATION = "Mumbai";

function weatherEmoji(condition = "") {
  const description = condition.toLowerCase();

  if (/thunder|storm/.test(description)) return "⛈️";
  if (/snow|sleet|ice|blizzard/.test(description)) return "❄️";
  if (/rain|drizzle|shower/.test(description)) return "🌧️";
  if (/fog|mist|haze|smoke|dust/.test(description)) return "🌫️";
  if (/overcast/.test(description)) return "☁️";
  if (/cloud/.test(description)) return "⛅";
  if (/sun|clear/.test(description)) return "☀️";
  return "🌤️";
}

function formatTime(epoch, timeZone, options) {
  return new Intl.DateTimeFormat("en", {
    ...options,
    timeZone,
  }).format(new Date(epoch * 1000));
}

function temperature(value) {
  return `${Math.round(value)}°`;
}

export default function Home() {
  const [weather, setWeather] = useState(null);
  const [query, setQuery] = useState("");
  const [unit, setUnit] = useState("C");
  const [loading, setLoading] = useState(true);
  const [locating, setLocating] = useState(false);
  const [error, setError] = useState("");

  const loadWeather = useCallback(async (place) => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `/api/weather?location=${encodeURIComponent(place)}`,
        { cache: "no-store" },
      );
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Unable to load weather right now.");
      }

      setWeather(data);
      setQuery("");
    } catch (requestError) {
      setError(
        requestError instanceof Error
          ? requestError.message
          : "Unable to load weather right now.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => loadWeather(DEFAULT_LOCATION), 0);
    return () => clearTimeout(timer);
  }, [loadWeather]);

  const hours = useMemo(() => {
    if (!weather) return [];

    const now = weather.current.last_updated_epoch;
    return weather.forecast.forecastday
      .flatMap((day) => day.hour)
      .filter((hour) => hour.time_epoch >= now)
      .slice(0, 8);
  }, [weather]);

  function search(event) {
    event.preventDefault();
    const place = query.trim();
    if (place && !loading) loadWeather(place);
  }

  function useCurrentLocation() {
    if (!navigator.geolocation || locating || loading) {
      if (!navigator.geolocation) {
        setError("Location access is not available in this browser.");
      }
      return;
    }

    setLocating(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLocating(false);
        loadWeather(`${coords.latitude},${coords.longitude}`);
      },
      (locationError) => {
        setLocating(false);
        setError(
          locationError.code === locationError.PERMISSION_DENIED
            ? "Location permission was denied. Search for a city instead."
            : "Could not determine your location. Please try again or search for a city.",
        );
      },
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }

  const degrees = (celsius, fahrenheit) =>
    temperature(unit === "C" ? celsius : fahrenheit, unit);
  const speed = (kilometers, miles) =>
    `${Math.round(unit === "C" ? kilometers : miles)} ${unit === "C" ? "km/h" : "mph"}`;

  return (
    <main className="weather-shell">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="Skycast home">
          <span className="brand-mark" aria-hidden="true">☼</span>
          <span>skycast</span>
        </Link>
        <span className="topbar-note">A little clarity for your day</span>
        <div className="topbar-actions">
          <button
            className="icon-button location-button"
            type="button"
            onClick={useCurrentLocation}
            disabled={loading || locating}
            aria-label="Use my current location"
            title="Use my current location"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .34 1.88l.06.06-1.7 2.94-.08-.03a1.7 1.7 0 0 0-1.83.37l-.06.06h-3.4l-.02-.08a1.7 1.7 0 0 0-1.24-1.4 1.7 1.7 0 0 0-1.84.54l-.05.07-2.94-1.7.03-.08a1.7 1.7 0 0 0-.37-1.83l-.06-.06v-3.4l.08-.02a1.7 1.7 0 0 0 1.4-1.24 1.7 1.7 0 0 0-.54-1.84l-.07-.05 1.7-2.94.08.03a1.7 1.7 0 0 0 1.83-.37l.06-.06h3.4l.02.08a1.7 1.7 0 0 0 1.24 1.4 1.7 1.7 0 0 0 1.84-.54l.05-.07 2.94 1.7-.03.08a1.7 1.7 0 0 0 .37 1.83l.06.06v3.4l-.08.02A1.7 1.7 0 0 0 19.4 15Z" />
            </svg>
          </button>
          <button
            className="icon-button refresh-button"
            type="button"
            onClick={() => loadWeather(weather?.location.name || DEFAULT_LOCATION)}
            disabled={loading}
            aria-label="Refresh weather"
            title="Refresh weather"
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M20 7v5h-5M4 17v-5h5" />
              <path d="M5.6 9a7 7 0 0 1 11.6-2L20 12M4 12l2.8 5a7 7 0 0 0 11.6-2" />
            </svg>
          </button>
        </div>
      </header>

      <section className="dashboard">
        <div className="intro-row">
          <div>
            <p className="eyebrow">YOUR WEATHER, AT A GLANCE</p>
            <h1>Weather that feels closer.</h1>
          </div>
          <form className="search-form" role="search" onSubmit={search}>
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <circle cx="10.8" cy="10.8" r="6.8" />
              <path d="m16 16 5 5" />
            </svg>
            <label className="sr-only" htmlFor="location-search">Search location</label>
            <input
              id="location-search"
              type="search"
              placeholder="Search a city or postcode"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              disabled={loading}
            />
            <button type="submit" disabled={loading || !query.trim()}>
              Search
            </button>
          </form>
        </div>

        {error && (
          <div className="error-banner" role="alert">
            <span>{error}</span>
            {weather && (
              <button
                type="button"
                onClick={() => loadWeather(weather.location.name)}
                disabled={loading}
              >
                Try again
              </button>
            )}
          </div>
        )}

        {!weather && loading ? (
          <div className="loading-panel" role="status" aria-live="polite">
            <span className="loading-sun" aria-hidden="true">☼</span>
            <p>Finding the forecast…</p>
          </div>
        ) : weather ? (
          <>
            <section className="current-card" aria-label="Current weather">
              <div className="current-main">
                <div className="current-location">
                  <span className="location-dot" aria-hidden="true" />
                  <div>
                    <h2>{weather.location.name}</h2>
                    <p>
                      {[weather.location.region, weather.location.country]
                        .filter(Boolean)
                        .join(", ")}
                    </p>
                  </div>
                </div>
                <p className="local-date">
                  {formatTime(weather.location.localtime_epoch, weather.location.tz_id, {
                    weekday: "long",
                    month: "long",
                    day: "numeric",
                    hour: "numeric",
                    minute: "2-digit",
                  })}
                </p>
                <div className="current-reading">
                  <span className="current-emoji" role="img" aria-label={weather.current.condition.text}>
                    {weatherEmoji(weather.current.condition.text)}
                  </span>
                  <div>
                    <div className="temperature">
                      {degrees(weather.current.temp_c, weather.current.temp_f)}
                    </div>
                    <p className="condition">{weather.current.condition.text}</p>
                  </div>
                </div>
                <p className="feels-like">
                  Feels like {degrees(weather.current.feelslike_c, weather.current.feelslike_f)}
                  <span> · </span>
                  H: {degrees(
                    weather.forecast.forecastday[0].day.maxtemp_c,
                    weather.forecast.forecastday[0].day.maxtemp_f,
                  )}{" "}
                  L: {degrees(
                    weather.forecast.forecastday[0].day.mintemp_c,
                    weather.forecast.forecastday[0].day.mintemp_f,
                  )}
                </p>
              </div>

              <div className="current-side">
                <div className="unit-toggle" aria-label="Temperature units">
                  <button
                    type="button"
                    className={unit === "C" ? "selected" : ""}
                    aria-pressed={unit === "C"}
                    onClick={() => setUnit("C")}
                  >
                    °C
                  </button>
                  <button
                    type="button"
                    className={unit === "F" ? "selected" : ""}
                    aria-pressed={unit === "F"}
                    onClick={() => setUnit("F")}
                  >
                    °F
                  </button>
                </div>
                <div className="sun-track">
                  <span>Sunrise</span>
                  <span className="sun-icon" aria-hidden="true">☀</span>
                  <span>Sunset</span>
                  <strong>{weather.forecast.forecastday[0].astro.sunrise}</strong>
                  <span />
                  <strong>{weather.forecast.forecastday[0].astro.sunset}</strong>
                </div>
              </div>
            </section>

            <section className="details-grid" aria-label="Weather details">
              <article className="detail-card">
                <span className="detail-icon" aria-hidden="true">💧</span>
                <p>Humidity</p>
                <strong>{weather.current.humidity}<small>%</small></strong>
              </article>
              <article className="detail-card">
                <span className="detail-icon" aria-hidden="true">↗</span>
                <p>Wind</p>
                <strong>{speed(weather.current.wind_kph, weather.current.wind_mph)}</strong>
              </article>
              <article className="detail-card">
                <span className="detail-icon" aria-hidden="true">◉</span>
                <p>UV index</p>
                <strong>{weather.current.uv}<small> / 11</small></strong>
              </article>
              <article className="detail-card">
                <span className="detail-icon" aria-hidden="true">◌</span>
                <p>Visibility</p>
                <strong>
                  {unit === "C"
                    ? `${weather.current.vis_km} km`
                    : `${weather.current.vis_miles} mi`}
                </strong>
              </article>
            </section>

            <div className="forecast-grid">
              <section className="content-card hourly-card">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">THE NEXT HOURS</p>
                    <h2>Hourly forecast</h2>
                  </div>
                  <span className="section-caption">Next 8 hours</span>
                </div>
                <div className="hour-list">
                  {hours.map((hour) => (
                    <article className="hour-item" key={hour.time_epoch}>
                      <p>
                        {formatTime(hour.time_epoch, weather.location.tz_id, {
                          hour: "numeric",
                        })}
                      </p>
                      <span role="img" aria-label={hour.condition.text}>
                        {weatherEmoji(hour.condition.text)}
                      </span>
                      <strong>{degrees(hour.temp_c, hour.temp_f)}</strong>
                      <small>{hour.chance_of_rain}% rain</small>
                    </article>
                  ))}
                </div>
              </section>

              <section className="content-card week-card">
                <div className="section-heading">
                  <div>
                    <p className="eyebrow">PLAN AHEAD</p>
                    <h2>3-day outlook</h2>
                  </div>
                  <span className="section-caption">Local forecast</span>
                </div>
                <div className="day-list">
                  {weather.forecast.forecastday.map((day, index) => (
                    <article className="day-item" key={day.date}>
                      <strong>{index === 0 ? "Today" : formatTime(
                        day.date_epoch,
                        weather.location.tz_id,
                        { weekday: "short" },
                      )}</strong>
                      <span className="day-condition" role="img" aria-label={day.day.condition.text}>
                        {weatherEmoji(day.day.condition.text)}
                      </span>
                      <span className="day-description">{day.day.condition.text}</span>
                      <div className="day-temperatures">
                        <strong>{degrees(day.day.maxtemp_c, day.day.maxtemp_f)}</strong>
                        <span>{degrees(day.day.mintemp_c, day.day.mintemp_f)}</span>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            </div>

            <footer className="dashboard-footer">
              <span>Weather moves fast. Check back before you head out.</span>
              <span>Updated {formatTime(weather.current.last_updated_epoch, weather.location.tz_id, {
                hour: "numeric",
                minute: "2-digit",
              })} local time</span>
            </footer>
          </>
        ) : null}
      </section>
    </main>
  );
}
