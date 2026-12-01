import { useEffect, useMemo, useState } from 'react'
import { CATEGORIES, GROUPS, categoriesOf, getCategory, type GroupId } from '../lib/categories'
import type { BasemapId } from '../lib/basemaps'
import type { Spot } from '../lib/types'

export interface DisplayPrefs {
  /** Types d'exercice masqués (identifiants de catégorie). */
  hidden: Set<string>
  showCenter: boolean
  showMe: boolean
  basemap: BasemapId
}

const COMPETENCES = GROUPS.filter((g) => /^C\d$/.test(g.id))

interface Props {
  open: boolean
  onClose: () => void
  spots: Spot[]
  prefs: DisplayPrefs
  onChange: (p: DisplayPrefs) => void
  view: 'map' | 'list'
  onView: (v: 'map' | 'list') => void
}

/**
 * Panneau latéral gauche : choix de ce qui est affiché sur la carte.
 * Sur grand écran il reste ouvert à côté de la carte ; sur téléphone il
 * glisse par-dessus et se ferme en touchant la carte.
 */
export default function Sidebar({ open, onClose, spots, prefs, onChange, view, onView }: Props) {
  const counts = useMemo(() => {
    const m = new Map<string, number>()
    for (const s of spots) {
      const id = getCategory(s.category).id
      m.set(id, (m.get(id) ?? 0) + 1)
    }
    return m
  }, [spots])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])

  const toggle = (id: string) => {
    const hidden = new Set(prefs.hidden)
    if (hidden.has(id)) hidden.delete(id)
    else hidden.add(id)
    onChange({ ...prefs, hidden })
  }
  const setMany = (ids: string[], show: boolean) => {
    const hidden = new Set(prefs.hidden)
    for (const id of ids) {
      if (show) hidden.delete(id)
      else hidden.add(id)
    }
    onChange({ ...prefs, hidden })
  }
  /** N'affiche que ces exercices (masque tous les autres). */
  const showOnly = (ids: string[]) => onChange({ ...prefs, hidden: new Set(CATEGORIES.map((c) => c.id).filter((id) => !ids.includes(id))) })
  // Compétence affichée seule (pour allumer la bonne pastille C1–C4).
  const onlyGroup = COMPETENCES.find((g) => CATEGORIES.every((c) => prefs.hidden.has(c.id) === (c.group !== g.id)))?.id

  // Groupes repliés par défaut (liste plus courte sur téléphone).
  const [opened, setOpened] = useState<Set<GroupId>>(new Set())
  const toggleOpen = (id: GroupId) =>
    setOpened((s) => {
      const n = new Set(s)
      if (n.has(id)) n.delete(id)
      else n.add(id)
      return n
    })

  const visibleCount = spots.filter((s) => !prefs.hidden.has(getCategory(s.category).id)).length

  return (
    <>
      <div className={`sidebar-backdrop ${open ? 'open' : ''}`} onClick={onClose} aria-hidden />
      <aside className={`sidebar ${open ? 'open' : ''}`} aria-label="Affichage de la carte" aria-hidden={!open}>
        <div className="sidebar-head">
          <h2>Affichage</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Fermer le menu">
            ✕
          </button>
        </div>

        <div className="view-switch" role="tablist" aria-label="Mode d'affichage">
          <button role="tab" aria-selected={view === 'map'} className={view === 'map' ? 'active' : ''} onClick={() => onView('map')}>
            🗺️ Carte
          </button>
          <button role="tab" aria-selected={view === 'list'} className={view === 'list' ? 'active' : ''} onClick={() => onView('list')}>
            📋 Liste
          </button>
        </div>

        <section>
          <div className="sidebar-section-head">
            <h3>Lieux d'exercice</h3>
            <span className="muted small">
              {visibleCount}/{spots.length}
            </span>
          </div>
          <div className="comp-chips" role="group" aria-label="Afficher une seule compétence">
            <button className={prefs.hidden.size === 0 ? 'on' : ''} onClick={() => onChange({ ...prefs, hidden: new Set() })}>
              Toutes
            </button>
            {COMPETENCES.map((g) => (
              <button
                key={g.id}
                className={onlyGroup === g.id ? 'on' : ''}
                style={{ ['--c' as string]: g.color }}
                onClick={() => showOnly(categoriesOf(g.id).map((c) => c.id))}
                title={`Afficher seulement ${g.id} – ${g.label}`}
              >
                {g.id}
              </button>
            ))}
          </div>
          <div className="sidebar-all">
            <button className="link" onClick={() => onChange({ ...prefs, hidden: new Set() })} disabled={prefs.hidden.size === 0}>
              Tout afficher
            </button>
            <button className="link" onClick={() => onChange({ ...prefs, hidden: new Set(CATEGORIES.map((c) => c.id)) })}>
              Tout masquer
            </button>
          </div>
          {GROUPS.map((g) => {
            // Anciennes catégories : seulement celles encore utilisées par des lieux.
            const cats = categoriesOf(g.id).filter((c) => g.id !== 'ancien' || (counts.get(c.id) ?? 0) > 0)
            if (!cats.length) return null
            const ids = cats.map((c) => c.id)
            const shown = ids.filter((id) => !prefs.hidden.has(id)).length
            const total = ids.reduce((n, id) => n + (counts.get(id) ?? 0), 0)
            const isOpen = opened.has(g.id)
            const single = g.id === 'autre'
            return (
              <div key={g.id} className={`cat-group ${g.id === 'ancien' ? 'old' : ''}`}>
                {!single && (
                  <div className="cat-group-head" style={{ ['--c' as string]: g.color }}>
                    <input
                      type="checkbox"
                      checked={shown === ids.length}
                      ref={(el) => {
                        if (el) el.indeterminate = shown > 0 && shown < ids.length
                      }}
                      onChange={() => setMany(ids, shown < ids.length)}
                      aria-label={`Afficher ${g.id === 'ancien' ? g.label : g.id}`}
                    />
                    <button className="cat-group-toggle" onClick={() => toggleOpen(g.id)} aria-expanded={isOpen}>
                      {g.id !== 'ancien' && <span className="comp-badge">{g.id}</span>}
                      <span className="cat-group-label">{g.label}</span>
                      <span className="check-count">{total}</span>
                      <span className={`chev ${isOpen ? 'open' : ''}`} aria-hidden>
                        ›
                      </span>
                    </button>
                  </div>
                )}
                {(isOpen || single) && (
                  <ul className="check-list">
                    {cats.map((c) => {
                      const n = counts.get(c.id) ?? 0
                      return (
                        <li key={c.id}>
                          <label className={n === 0 ? 'empty' : ''}>
                            <input type="checkbox" checked={!prefs.hidden.has(c.id)} onChange={() => toggle(c.id)} />
                            <span className="dot-emoji" style={{ background: c.color }} aria-hidden>
                              {c.emoji}
                            </span>
                            <span className="check-label">
                              {c.code && <span className="check-code">{c.code}</span>}
                              {c.label}
                            </span>
                            <span className="check-count">{n}</span>
                          </label>
                          <button className="only-btn" onClick={() => showOnly([c.id])} aria-label={`Afficher seulement ${c.label}`}>
                            seul
                          </button>
                        </li>
                      )
                    })}
                  </ul>
                )}
              </div>
            )
          })}
        </section>

        <section>
          <div className="sidebar-section-head">
            <h3>Repères</h3>
          </div>
          <ul className="check-list">
            <li>
              <label>
                <input type="checkbox" checked={prefs.showCenter} onChange={() => onChange({ ...prefs, showCenter: !prefs.showCenter })} />
                <span className="dot-emoji" style={{ background: '#0f172a' }} aria-hidden>
                  🏫
                </span>
                <span className="check-label">Centre de formation</span>
              </label>
            </li>
            <li>
              <label>
                <input type="checkbox" checked={prefs.showMe} onChange={() => onChange({ ...prefs, showMe: !prefs.showMe })} />
                <span className="dot-emoji" style={{ background: '#2563eb' }} aria-hidden>
                  ●
                </span>
                <span className="check-label">Ma position GPS</span>
              </label>
            </li>
          </ul>
        </section>

        <p className="muted small sidebar-note">Ces choix ne concernent que votre appareil.</p>
      </aside>
    </>
  )
}
