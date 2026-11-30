import './style.css'
import { searchWeather } from './services/openMeteo'
import type { CombinedWeatherData } from './types/weather'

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
  } else {
    setState('empty')
  }

  setSearchAvailability(true)
  cityInput.focus()
})
