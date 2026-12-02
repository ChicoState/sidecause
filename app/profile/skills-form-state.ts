export type ProfileSkillsFormState = {
  error: string
  success: string
  values: { skills: string[] }
}

export const initialProfileSkillsFormState: ProfileSkillsFormState = {
  error: '',
  success: '',
  values: { skills: [] },
}
