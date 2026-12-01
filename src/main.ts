import './style.css'
import { searchWeather } from './services/openMeteo'
import type { CombinedWeatherData } from './types/weather'
import { getWeatherDescription } from './utils/weatherCode'
import { getWindDirection } from './utils/windDirection'
import sunIconUrl from './assets/sun.svg'
import moonIconUrl from './assets/moon.svg'

const app = document.querySelector<HTMLDivElement>('#app')

if (!app) {
  throw new Error('Elemento raiz da aplicação não encontrado.')
}

const appElement = app

appElement.innerHTML = `
  <form class="search-area" id="search-form" role="search">
    <label class="visually-hidden" for="city-input">Nome da cidade</label>
    <input
      class="search-input"
      id="city-input"
      name="city"
      type="search"
      placeholder="Digite o nome da cidade"
      autocomplete="off"
    />
    <button class="search-button" id="search-button" type="submit">Buscar</button>
  </form>

  <section class="weather-card" id="weather-card" aria-live="polite">
    <aside class="weather-sidebar" id="weather-sidebar" aria-label="Dados principais do clima"></aside>
    <section class="weather-main" id="weather-main" aria-label="Métricas do clima">
      <div class="empty-state" id="empty-state">
        <p>Pesquise uma cidade para ver o clima</p>
      </div>
    </section>
  </section>
`

function getRequiredElement<T extends HTMLElement>(selector: string): T {
  const element = appElement.querySelector<T>(selector)
  if (!element) {
    throw new Error(`Elemento obrigatório não encontrado: ${selector}`)
  }
  return element
}

const searchForm = getRequiredElement<HTMLFormElement>('#search-form')
const cityInput = getRequiredElement<HTMLInputElement>('#city-input')
const searchButton = getRequiredElement<HTMLButtonElement>('#search-button')
const weatherCard = getRequiredElement<HTMLElement>('#weather-card')
const weatherSidebar = getRequiredElement<HTMLElement>('#weather-sidebar')
const weatherMain = getRequiredElement<HTMLElement>('#weather-main')

type WeatherState = 'empty' | 'loading' | 'result'

let currentState: WeatherState = 'empty'
let currentWeather: CombinedWeatherData | null = null

function setState(state: WeatherState): void {
  currentState = state
  weatherCard.dataset.state = state
  weatherSidebar.replaceChildren()

  if (state === 'empty') {
    currentWeather = null
    weatherCard.removeAttribute('aria-label')
    weatherMain.innerHTML = `
      <div class="empty-state" id="empty-state">
        <p>Pesquise uma cidade para ver o clima</p>
      </div>
    `
  } else if (state === 'loading') {
    weatherCard.removeAttribute('aria-label')
    weatherMain.innerHTML = `
      <div class="loading-state" id="loading-state" role="status" aria-label="Carregando clima">
        <span class="loading-spinner" aria-hidden="true"></span>
        <p>Buscando clima...</p>
      </div>
    `
  } else {
    weatherCard.setAttribute(
      'aria-label',
      currentWeather ? `Resultado do clima para ${currentWeather.name}` : 'Resultado do clima',
    )
    weatherMain.replaceChildren()
  }
}

function setSearchAvailability(isAvailable: boolean): void {
  cityInput.disabled = !isAvailable
  searchButton.disabled = !isAvailable
  searchButton.textContent = isAvailable ? 'Buscar' : 'Buscando...'
}

function formatCurrentDate(timezone: string): string {
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: timezone,
  }).format(new Date())
}

function formatValue(value: number, unit: string): string {
  const trimmedUnit = unit.trim()
  const needsSpace = trimmedUnit.length > 0 &&
    !trimmedUnit.startsWith('%') &&
    !trimmedUnit.startsWith('°')

  return `${value}${needsSpace ? ' ' : ''}${trimmedUnit}`
}

function renderWeather(weather: CombinedWeatherData): void {
  const { current, current_units } = weather
  const temperature = formatValue(
    current.temperature_2m,
    current_units.temperature_2m,
  )
  const weatherDescription = getWeatherDescription(current.weather_code ?? -1)
  const isDay = current.is_day === 1
  const dayNightIcon = isDay ? sunIconUrl : moonIconUrl
  const dayNightLabel = isDay ? 'Dia' : 'Noite'

  weatherSidebar.innerHTML = `
    <div class="temperature">${temperature}</div>
    <p class="location">${weather.name}, ${weather.country_code}</p>
    <p class="current-date">${formatCurrentDate(weather.timezone)}</p>
    <div class="day-night">
      <img src="${dayNightIcon}" alt="" width="24" height="24" />
      <span>${dayNightLabel}</span>
    </div>
    <p class="weather-condition">${weatherDescription}</p>
  `

  const windDegrees = Math.round(current.wind_direction_10m)
  const windCardinal = getWindDirection(current.wind_direction_10m)

  weatherMain.innerHTML = `
    <div class="metrics-grid">
      <article class="metric-item">
        <span class="metric-label">Umidade</span>
        <strong class="metric-value">${formatValue(
          current.relative_humidity_2m,
          current_units.relative_humidity_2m,
        )}</strong>
      </article>
      <article class="metric-item">
        <span class="metric-label">Sensação térmica</span>
        <strong class="metric-value">${formatValue(
          current.apparent_temperature,
          current_units.apparent_temperature,
        )}</strong>
      </article>
      <article class="metric-item">
        <span class="metric-label">Precipitação</span>
        <strong class="metric-value">${formatValue(
          current.precipitation_probability,
          current_units.precipitation_probability,
        )}</strong>
      </article>
      <article class="metric-item">
        <span class="metric-label">Vento</span>
        <strong class="metric-value">${formatValue(
          current.wind_speed_10m,
          current_units.wind_speed_10m,
        )} · ${windDegrees}° (${windCardinal})</strong>
      </article>
    </div>
  `
}

setState('empty')

searchForm.addEventListener('submit', async (event) => {
  event.preventDefault()

  if (currentState === 'loading') {
    return
  }

  const cityName = cityInput.value.trim()
  if (!cityName) {
    cityInput.value = ''
    cityInput.focus()
    setState('empty')
    return
  }

  cityInput.value = cityName
  setSearchAvailability(false)
  setState('loading')

  const result = await searchWeather(cityName)

  if (result) {
    currentWeather = result
    setState('result')
    renderWeather(result)
  } else {
    setState('empty')
  }

  setSearchAvailability(true)
  cityInput.focus()
})
