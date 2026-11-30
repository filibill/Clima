import './style.css'

const app = document.querySelector<HTMLDivElement>('#app')

if (!app) {
  throw new Error('Elemento raiz da aplicação não encontrado.')
}

app.innerHTML = `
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
