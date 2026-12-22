// "Watch this stop" moves the 3D journey above to that stop. Without this script the link opens the full window there.
document.querySelectorAll('.jr-go').forEach(function (a) {
  a.addEventListener('click', function (e) {
    var f = document.getElementById('stage')
    if (e.metaKey || e.ctrlKey || e.shiftKey || !f || !f.contentWindow) return
    e.preventDefault()
    f.contentWindow.postMessage({ journeyRoute: a.dataset.route, journeyStop: Number(a.dataset.stop) }, location.origin)
    f.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
    f.focus()
  })
})
