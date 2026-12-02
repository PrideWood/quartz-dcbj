let shareStatusTimeout: number | undefined

document.addEventListener("click", async (event) => {
  if (!(event.target instanceof Element)) return
  const button = event.target.closest<HTMLButtonElement>("[data-share-page]")
  if (!button) return

  const status = button.closest("footer")?.querySelector('[role="status"]')
  if (!status) return

  const url = new URL(location.href)
  url.hash = ""
  for (const key of [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content",
    "ref",
    "source",
  ]) {
    url.searchParams.delete(key)
  }

  button.disabled = true
  window.clearTimeout(shareStatusTimeout)
  status.textContent = ""
  try {
    const response = await fetch("https://go.dacnote.cn/api/shorten.php", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ url: url.href }),
    })
    const data = await response.json()
    if (!response.ok || typeof data.shorturl !== "string") {
      throw new Error("Short link unavailable")
    }
    await navigator.clipboard.writeText(data.shorturl)
    status.textContent = "已复制短链"
  } catch {
    try {
      await navigator.clipboard.writeText(url.href)
      status.textContent = "已复制页面链接"
    } catch {
      status.textContent = "无法复制链接"
    }
  } finally {
    button.disabled = false
    shareStatusTimeout = window.setTimeout(() => {
      status.textContent = ""
    }, 3000)
  }
})
