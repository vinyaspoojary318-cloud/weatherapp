# Skycast

Skycast is a responsive weather dashboard with live current conditions, an hourly forecast, and a 3-day outlook.

## Setup

The app uses the WeatherAPI.com forecast endpoint. Add your API key to `.env.local`:

```env
WEATHER_API_KEY=your_weatherapi_key
```

The existing lowercase `weather_api_key` variable is also supported. The key is read only by the server-side weather route and is never sent as part of the browser bundle.

## Run locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Search for a city or postcode, switch between Celsius and Fahrenheit, or use the location button to see your local forecast.
