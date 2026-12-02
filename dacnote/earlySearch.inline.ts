// The community search plugin creates its results list and binds its controls
// in the same task, after building the index. Accept input in the meantime.
let dismissPendingSearch: (() => void) | undefined

function openPendingSearch(button: HTMLButtonElement, tags = false) {
  const search = button.closest(".search")
  const panel = search?.querySelector<HTMLElement>(".search-container")
  const input = panel?.querySelector<HTMLInputElement>(".search-bar")
  const layout = panel?.querySelector<HTMLElement>(".search-layout")
  if (!panel || !input || !layout || layout.querySelector(".results-container")) return

  dismissPendingSearch?.()
  const sidebar = button.closest<HTMLElement>(".sidebar")
  const status = document.createElement("div")
  status.setAttribute("role", "status")
  status.textContent = "正在准备搜索索引…"
  layout.before(status)
  panel.classList.add("active")
  button.setAttribute("aria-expanded", "true")
  if (sidebar) sidebar.style.zIndex = "9999"
  if (tags) input.value = "#"
  input.focus()

  const observer = new MutationObserver(() => {
    if (!layout.querySelector(".results-container")) return
    cleanup()
    if (input.value) input.dispatchEvent(new Event("input"))
  })
  observer.observe(layout, { childList: true })

  function cleanup() {
    observer.disconnect()
    status.remove()
    dismissPendingSearch = undefined
  }
  dismissPendingSearch = () => {
    cleanup()
    panel!.classList.remove("active")
    button.setAttribute("aria-expanded", "false")
    if (sidebar) sidebar.style.zIndex = ""
    input!.value = ""
    if (button.isConnected) button.focus()
  }
}

document.addEventListener("click", (event) => {
  if (!(event.target instanceof Element)) return
  const button = event.target.closest<HTMLButtonElement>(".search-button")
  if (button) openPendingSearch(button)
  else if (event.target.matches(".search-container")) dismissPendingSearch?.()
})

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") dismissPendingSearch?.()
  if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "k") return
  const button = document.querySelector<HTMLButtonElement>(".search-button")
  if (!button || button.closest(".search")?.querySelector(".results-container")) return
  event.preventDefault()
  if (dismissPendingSearch && !event.shiftKey) dismissPendingSearch()
  else openPendingSearch(button, event.shiftKey)
})

document.addEventListener("prenav", () => dismissPendingSearch?.())
