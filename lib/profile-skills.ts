export type ProfileSkill = {
  id: string
  label: string
  category: string
}

export const PROFILE_SKILLS: ProfileSkill[] = [
  { id: 'lift-10-lbs', label: 'Can lift 10 lbs', category: 'Physical help' },
  { id: 'lift-25-lbs', label: 'Can lift 25 lbs', category: 'Physical help' },
  { id: 'lift-50-lbs', label: 'Can lift 50 lbs', category: 'Physical help' },
  {
    id: 'stand-for-hours',
    label: 'Comfortable standing for several hours',
    category: 'Physical help',
  },
  {
    id: 'outdoor-work',
    label: 'Comfortable working outdoors',
    category: 'Physical help',
  },
  {
    id: 'weather-work',
    label: 'Comfortable working in hot or cold weather',
    category: 'Physical help',
  },
  {
    id: 'ladder-safety',
    label: 'Can use a ladder safely',
    category: 'Physical help',
  },
  { id: 'gardening', label: 'Gardening', category: 'Hands-on and practical' },
  {
    id: 'landscaping',
    label: 'Landscaping',
    category: 'Hands-on and practical',
  },
  { id: 'painting', label: 'Painting', category: 'Hands-on and practical' },
  {
    id: 'cleaning',
    label: 'Basic cleaning',
    category: 'Hands-on and practical',
  },
  {
    id: 'organizing-sorting',
    label: 'Organizing and sorting',
    category: 'Hands-on and practical',
  },
  {
    id: 'basic-repairs',
    label: 'Basic repairs',
    category: 'Hands-on and practical',
  },
  {
    id: 'furniture-assembly',
    label: 'Furniture assembly',
    category: 'Hands-on and practical',
  },
  { id: 'hand-tools', label: 'Hand tools', category: 'Hands-on and practical' },
  {
    id: 'power-tools',
    label: 'Power tools',
    category: 'Hands-on and practical',
  },
  {
    id: 'has-car',
    label: 'Has a car',
    category: 'Transportation and logistics',
  },
  {
    id: 'transport-small-items',
    label: 'Can transport small items',
    category: 'Transportation and logistics',
  },
  {
    id: 'transport-large-items',
    label: 'Can transport large items',
    category: 'Transportation and logistics',
  },
  {
    id: 'load-unload',
    label: 'Can help load or unload',
    category: 'Transportation and logistics',
  },
  {
    id: 'map-navigation',
    label: 'Can navigate using a map',
    category: 'Transportation and logistics',
  },
  {
    id: 'child-friendly',
    label: 'Child-friendly',
    category: 'People and community',
  },
  {
    id: 'senior-friendly',
    label: 'Comfortable working with seniors',
    category: 'People and community',
  },
  {
    id: 'animal-friendly',
    label: 'Comfortable working with animals',
    category: 'People and community',
  },
  {
    id: 'customer-service',
    label: 'Customer service',
    category: 'People and community',
  },
  { id: 'event-setup', label: 'Event setup', category: 'People and community' },
  {
    id: 'event-coordination',
    label: 'Event coordination',
    category: 'People and community',
  },
  {
    id: 'public-speaking',
    label: 'Public speaking',
    category: 'People and community',
  },
  {
    id: 'food-preparation',
    label: 'Food preparation',
    category: 'Food and supplies',
  },
  {
    id: 'food-handling',
    label: 'Food handling',
    category: 'Food and supplies',
  },
  {
    id: 'packing-supplies',
    label: 'Packing supplies',
    category: 'Food and supplies',
  },
  {
    id: 'inventory-tracking',
    label: 'Inventory tracking',
    category: 'Food and supplies',
  },
  { id: 'photography', label: 'Photography', category: 'Digital and creative' },
  {
    id: 'graphic-design',
    label: 'Graphic design',
    category: 'Digital and creative',
  },
  {
    id: 'social-media',
    label: 'Social media',
    category: 'Digital and creative',
  },
  {
    id: 'computer-help',
    label: 'Computer help',
    category: 'Digital and creative',
  },
  { id: 'data-entry', label: 'Data entry', category: 'Digital and creative' },
  {
    id: 'writing-editing',
    label: 'Writing and editing',
    category: 'Digital and creative',
  },
  { id: 'spanish', label: 'Spanish', category: 'Communication' },
  { id: 'asl', label: 'American Sign Language', category: 'Communication' },
  { id: 'translation', label: 'Translation', category: 'Communication' },
  { id: 'interpretation', label: 'Interpretation', category: 'Communication' },
]

const PROFILE_SKILLS_BY_ID = new Map(
  PROFILE_SKILLS.map((skill) => [skill.id, skill]),
)

export function getProfileSkills(ids: string[]) {
  return ids.flatMap((id) => {
    const skill = PROFILE_SKILLS_BY_ID.get(id)
    return skill ? [skill] : []
  })
}

export function filterProfileSkills(query: string) {
  const normalizedQuery = query.trim().toLocaleLowerCase()
  if (!normalizedQuery) return PROFILE_SKILLS
  return PROFILE_SKILLS.filter((skill) =>
    `${skill.label} ${skill.category}`
      .toLocaleLowerCase()
      .includes(normalizedQuery),
  )
}
