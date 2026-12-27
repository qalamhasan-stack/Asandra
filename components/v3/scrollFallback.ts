// Use stationary frames for measurements and do all layout reads first.
// Reconnect on route changes, only in browsers without native view timelines.
export function scrollFallback() {
  if (CSS.supports('(animation-timeline: view()) and (animation-range: entry 0% cover 25%)')) return

  const motion = matchMedia('(prefers-reduced-motion: no-preference)')
  const bar = document.querySelector<HTMLElement>('.practice-nav')!
  const frames = document.querySelectorAll<HTMLElement>(
    '.page-photo, .image-crop, .practice-about picture, .practice-visit picture, [data-consultation] aside picture, .care-portraits a > div, .prose > h2, .section h2, .footer-head',
  )
  const visible = new Set<HTMLElement>()
  const observer = new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries) {
        if (isIntersecting) visible.add(target as HTMLElement)
        else visible.delete(target as HTMLElement)
      }
      queueFrame()
    },
    { rootMargin: '120px 0px' },
  )
  const resize = new ResizeObserver(queueFrame)
  let frame = 0
  const clamp = (n: number) => Math.max(0, Math.min(1, n))

  function render() {
    frame = 0
    const height = innerHeight
    const distance = Math.max(1, document.documentElement.scrollHeight - height)
    const samples = Array.from(visible, (node) => {
      const rect = node.getBoundingClientRect()
      return { node, progress: clamp((height - rect.top) / (height + rect.height)) }
    })
    bar.style.setProperty('--v3-position', String(clamp(scrollY / distance)))
    for (const { node, progress } of samples) node.style.setProperty('--v3-position', String(progress))
  }
  function queueFrame() {
    if (motion.matches && !frame) frame = requestAnimationFrame(render)
  }
  function stop() {
    observer.disconnect()
    resize.disconnect()
    visible.clear()
    cancelAnimationFrame(frame)
    frame = 0
    window.removeEventListener('scroll', queueFrame)
    window.removeEventListener('resize', queueFrame)
    bar.removeAttribute('data-manual-scroll')
    bar.style.removeProperty('--v3-position')
    frames.forEach((node) => node.style.removeProperty('--v3-position'))
  }
  function sync() {
    if (!motion.matches) return stop()
    bar.setAttribute('data-manual-scroll', '')
    frames.forEach((node) => observer.observe(node))
    resize.observe(document.body)
    window.addEventListener('scroll', queueFrame, { passive: true })
    window.addEventListener('resize', queueFrame)
    queueFrame()
  }
  sync()
  motion.addEventListener('change', sync)
  return () => {
    motion.removeEventListener('change', sync)
    stop()
  }
}
