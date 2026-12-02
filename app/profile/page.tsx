import { redirect } from 'next/navigation'
import { auth } from '../../auth'
import { prisma } from '../../lib/prisma'
import { getProfileImageOptions } from '../../lib/profile-images'
import { getLevelForXp } from '../../lib/xp'
import { getProfilePosts } from './profile-post-data'
import ProfileView from './ProfileView'

export default async function ProfilePage() {
  const session = await auth()
  if (!session?.user?.email) {
    redirect('/login')
  }

  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: {
      id: true,
      avatarId: true,
      createdAt: true,
      description: true,
      xp: true,
      displayName: true,
      location: true,
      locationId: true,
      skills: true,
    },
  })
  if (!user) {
    redirect('/login')
  }
  const imageOptions = await getProfileImageOptions()
  const posts = await getProfilePosts(user.id)

  return (
    <ProfileView
      avatarId={user.avatarId ?? imageOptions[0].id}
      imageOptions={imageOptions}
      memberSince={user.createdAt}
      posts={posts}
      name={user.displayName ?? session.user.name}
      location={user.location}
      locationId={user.locationId}
      description={user.description}
      level={getLevelForXp(user.xp)}
      xp={user.xp}
      skills={user.skills}
    />
  )
}
