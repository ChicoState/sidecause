export function getPostBackLink(from: string | undefined) {
  if (from === 'profile') {
    return { href: '/profile', label: 'Back to profile' }
  }

  return { href: '/posts', label: 'Back to posts' }
}
