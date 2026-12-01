'use client'

import { useState } from 'react'

import { bountySkills } from '../../../lib/bounty-xp'
import styles from './create.module.css'

export function SkillCatalogEditor() {
  const [selectedSkills, setSelectedSkills] = useState<string[]>([])

  function toggleSkill(name: string, selected: boolean) {
    setSelectedSkills((current) => {
      if (selected) {
        if (current.length >= 3 || current.includes(name)) return current
        return [...current, name]
      }
      return current.filter((skill) => skill !== name)
    })
  }

  return (
    <fieldset className={styles.requirementGroup}>
      <legend>Skills</legend>
      <p className={styles.fieldHint}>
        Choose up to three. Manual Labor is used automatically if you choose
        none.
      </p>
      <div className={styles.skillTableWrap}>
        <table className={styles.skillTable}>
          <caption className={styles.visuallyHidden}>
            Fixed skills and XP multipliers
          </caption>
          <thead>
            <tr>
              <th scope="col">Skill</th>
              <th scope="col">XP multiplier</th>
              <th scope="col">Use</th>
              <th scope="col">Requirement</th>
            </tr>
          </thead>
          <tbody>
            {bountySkills.map((skill) => {
              if (skill.name === 'Manual Labor') {
                return (
                  <tr key={skill.name}>
                    <th scope="row">{skill.name}</th>
                    <td>{skill.multiplier.toFixed(1)}×</td>
                    <td colSpan={2}>
                      Automatic default when no skill is chosen
                    </td>
                  </tr>
                )
              }

              const selected = selectedSkills.includes(skill.name)
              return (
                <tr key={skill.name}>
                  <th scope="row">{skill.name}</th>
                  <td>{skill.multiplier.toFixed(1)}×</td>
                  <td>
                    <input
                      aria-label={`Use ${skill.name}`}
                      checked={selected}
                      disabled={!selected && selectedSkills.length >= 3}
                      name="skillName"
                      onChange={(event) =>
                        toggleSkill(skill.name, event.currentTarget.checked)
                      }
                      type="checkbox"
                      value={skill.name}
                    />
                  </td>
                  <td>
                    <label className={styles.skillLevelLabel}>
                      <span className={styles.visuallyHidden}>
                        {skill.name} requirement level
                      </span>
                      <select
                        disabled={!selected}
                        name="skillLevel"
                        defaultValue="REQUIRED"
                      >
                        <option value="REQUIRED">Required</option>
                        <option value="RECOMMENDED">Recommended</option>
                      </select>
                    </label>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <span className={styles.fieldHint}>
        Selected skills count toward the XP multiplier.
      </span>
    </fieldset>
  )
}
