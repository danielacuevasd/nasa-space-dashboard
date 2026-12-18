import { useEffect, useState } from 'react'

/**
 * The id of the section crossing a line a third of the way down the viewport,
 * to highlight it in the navigation.
 */
export function useActiveSection(ids: readonly string[], layoutKey?: string): string {
  const [active, setActive] = useState(ids[0])
  const key = ids.join(',')

  useEffect(() => {
    const sectionIds = key.split(',')
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting)
        if (visible && window.scrollY >= 40) setActive(visible.target.id)
      },
      { rootMargin: '-33% 0px -66% 0px' },
    )
    for (const id of sectionIds) {
      const element = document.getElementById(id)
      if (element) observer.observe(element)
    }
    // At the very top the first section wins, even if the next one already reaches the line.
    const onScroll = () => {
      if (window.scrollY < 40) setActive(sectionIds[0])
    }
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      observer.disconnect()
      window.removeEventListener('scroll', onScroll)
    }
    // layoutKey: the sections remount when the layout changes, so observe them again.
  }, [key, layoutKey])

  return active
}
