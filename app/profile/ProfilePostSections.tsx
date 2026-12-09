import Link from 'next/link'

import type { ProfilePost, ProfilePosts } from './profile-post-data'
import styles from './profile.module.css'

export function ProfilePostSections({ posts }: { posts: ProfilePosts }) {
  return (
    <section aria-label="Profile posts" className={styles.profilePosts}>
      <ProfilePostSection
        emptyMessage="You have not signed up for any posts yet."
        posts={posts.signedUp}
        title="Signed up"
      />
      <ProfilePostSection
        emptyMessage="You have not completed any posts yet."
        posts={posts.completed}
        title="Completed"
      />
      <ProfilePostSection
        emptyMessage="You have not created any posts yet."
        posts={posts.created}
        title="Created"
      />
    </section>
  )
}

function ProfilePostSection({
  emptyMessage,
  posts,
  title,
}: {
  emptyMessage: string
  posts: ProfilePost[]
  title: string
}) {
  return (
    <section className={styles.profilePostColumn}>
      <h2>
        {title} ({posts.length})
      </h2>
      {posts.length === 0 ? (
        <p className={styles.profilePostsEmpty} role="status">
          {emptyMessage}
        </p>
      ) : (
        <ul className={styles.profilePostList}>
          {posts.map((post) => (
            <li key={post.id}>
              <Link href={`/posts/${encodeURIComponent(post.id)}?from=profile`}>
                <span>{post.title}</span>
                <span className={styles.profilePostMetadata}>
                  {formatStatus(post.status)} ·{' '}
                  {formatSchedule(post.scheduledAt)}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

function formatStatus(status: ProfilePost['status']) {
  return status.charAt(0) + status.slice(1).toLowerCase()
}

function formatSchedule(scheduledAt: string) {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(new Date(scheduledAt))
}
