'use client'

import { useActionState, useEffect, useMemo, useState } from 'react'

import { filterProfileSkills, PROFILE_SKILLS } from '../../lib/profile-skills'

import { updateProfileSkillsAction } from './actions'
import { initialProfileSkillsFormState } from './skills-form-state'
import styles from './profile.module.css'

export default function ProfileSkillsPicker({
  onSaved,
  selectedSkills,
}: {
  onSaved: (skills: string[]) => void
  selectedSkills: string[]
}) {
  const [query, setQuery] = useState('')
  const [selected, setSelected] = useState(selectedSkills)
  const [state, formAction, isPending] = useActionState(
    updateProfileSkillsAction,
    {
      ...initialProfileSkillsFormState,
      values: { skills: selectedSkills },
    },
  )
  const visibleSkills = useMemo(() => filterProfileSkills(query), [query])
  const selectedIds = selected
  const visibleIds = new Set(visibleSkills.map((skill) => skill.id))

  useEffect(() => {
    if (state.success) {
      onSaved(state.values.skills)
    }
  }, [onSaved, state.success, state.values.skills])

  return (
    <form action={formAction} className={styles.skillsForm}>
      <label htmlFor="profile-skills-search">Search skills</label>
      <input
        id="profile-skills-search"
        onChange={(event) => setQuery(event.target.value)}
        placeholder="Search preset skills"
        type="search"
        value={query}
      />
      {selectedIds
        .filter((id) => !visibleIds.has(id))
        .map((id) => (
          <input key={id} name="skills" type="hidden" value={id} />
        ))}
      <div aria-label="Profile skills" className={styles.skillOptions}>
        {visibleSkills.map((skill) => {
          const isSelected = selectedIds.includes(skill.id)
          return (
            <label className={styles.skillOption} key={skill.id}>
              <input
                checked={isSelected}
                name="skills"
                onChange={() =>
                  setSelected((current) =>
                    isSelected
                      ? current.filter((id) => id !== skill.id)
                      : [...current, skill.id],
                  )
                }
                type="checkbox"
                value={skill.id}
              />
              <span>{skill.label}</span>
            </label>
          )
        })}
        {visibleSkills.length === 0 && (
          <p className={styles.skillEmpty}>
            No preset skills match that search.
          </p>
        )}
      </div>
      <button disabled={isPending} type="submit">
        {isPending ? 'Saving…' : 'Save skills'}
      </button>
      {state.error && <p className={styles.settingError}>{state.error}</p>}
      {state.success && <p className={styles.savedMessage}>{state.success}</p>}
    </form>
  )
}

export function ProfileSkillList({ skills }: { skills: string[] }) {
  const selectedSkills = PROFILE_SKILLS.filter((skill) =>
    skills.includes(skill.id),
  )
  if (selectedSkills.length === 0) return null

  return (
    <section
      aria-labelledby="profile-skills-title"
      className={styles.profileSkills}
    >
      <h2 id="profile-skills-title">Skills</h2>
      <ul>
        {selectedSkills.map((skill) => (
          <li key={skill.id}>{skill.label}</li>
        ))}
      </ul>
    </section>
  )
}
