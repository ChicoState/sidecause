export default function HelpPage() {
  return (
    <main>
      <section className="hero" aria-labelledby="hero-title">
        <h2 id="hero-title">What is this about?</h2>
        <p>
          Side Cause is a volunteering site that uses a &quot;bounty&quot;
          system. Local businesses and charities benefit from the help they get,
          and volunteers get a cash reward out of it. Everyone wins!
        </p>
        <div>
          <h3 className="hero__lede">For volunteers</h3>
          <p>
            To begin, sign up for an account and set your location so that you
            can get listings relevant to you. Next, visit the Posts page to see
            what listings are available. If one looks good to you, you can sign
            up for it.
          </p>
        </div>
        <div>
          <h3 className="hero__lede">For organizations</h3>
          <p>TBD</p>
        </div>
      </section>
      <section>
        <h2>About Us</h2>
        <p>
          We are a team of 6 people: Parker Close, Elijah Coleman, Jasper
          Eerkins, Lee Howard, Adrianna Jewell, and Kong Meng Xiong.
        </p>
        <ul className="principles__list">
          <li>
            <p>
              Parker Close: I was born in and grew up in Northern California.
              Until about 4th grade, I lived and attended school in a very small
              town (~10 students per grade level). I graduated from High School
              in Willows in 2020 before attending Montana State University in
              Bozeman for computer engineering. Due to reasons I won&apos;t get into
              here, I did not finish my degree in computer engineering; in
              Spring of 2025, I transfered to CSU Chico and have been working
              towards a degree in Computer Science. In my spare time, I enjoy
              playing video games, with some of my favorites being:{' '}
              <i>
                Guild Wars 2, Outer Wilds, Divinity: Original Sin 2, Big Walk,
                Grim Dawn, Deltarune, Lingo/Lingo 2, Noita,
              </i>{' '}
              and many many more. I also love to listen to audiobooks! Some of
              my favorite series are:{' '}
              <i>The Primal Hunter, This Trilogy is Bullshit!</i> (which funnily
              is 4 books)
              <i>
                , Beware of Chicken, Defiance of the Fall, Divine Apostasy, Mark
                of the Fool, The Perfect Run, The Ripple System,
              </i>{' '}
              and <i>The Saga of the Nothing Mage</i>.
            </p>
          </li>
          <li>
            <p>
              Lee Howard: I was born in Oroville, CA and raised there for most
              of my life. I went to school at Las Plumas High School and
              graduated in 2022. Afterwards, I went to Butte College for a few
              semesters before traveling to Brazil for a year and a half. After
              coming back, I transferred to Chico State and am currently a
              junior in the Computer Science department.
            </p>
          </li>
          <li>
            <p>
              Adrianna Jewell: I have lived in Chico for the vast majority of my
              life. I began working towards a degree in Computer Science in 2022
              at Butte College because I was interested in software development.
              I transferred to Chico State in 2024 and plan to graduate Fall
              2027.
            </p>
          </li>
          <li>
            <p>
              Kong Meng Xiong: I&apos;m a junior at California State University,
              Chico, majoring in Computer Science. My time at Chico has been an
              incredible experience, and I&apos;ve met so many unique and awesome
              people. Working on this project, I&apos;ve gained so much knowledge in
              working together as a team, as well as additional computer skills.
              I grew up in Sacramento and had my first experience with coding in
              2nd grade. While the coding was simple, it sparked my love for the
              creative side of programming and making your ideas come to life.
              And as expected, some of my hobbies involve playing games,
              watching art videos(3d modeling, art analysis, game VFX
              breakdowns, etc.), and brainstorming stories.
            </p>
          </li>
        </ul>
      </section>
      <section>
        <h2>FAQ</h2>
        <div>
          <h3 className="hero__lede">
            What are the various difficulty levels?
          </h3>
          <p>
            Difficulty is determined by the amount of effort required to do a
            task, as well as how long it will take.
          </p>
          <ol>
            <li>
              Easy: Tasks that can be completed in an hour or less and/or can be
              completed sitting down.
            </li>
            <li>
              Medium: Tasks that can be completed in 1-2 hours and/or require
              minimal physical labor.
            </li>
            <li>
              Normal: Tasks that can be completed in 2-3 hours and/or require a
              decent amount of physical labor.
            </li>
            <li>
              Hard: Tasks that can be completed in 3-5 hours and/or require a
              high amount of physical labor.
            </li>
            <li>
              Extra Hard: Tasks that can be completed in 5 or more hours and/or
              require strenuous physical labor.
            </li>
          </ol>
          <p>
            Required skills for a task may also affect its difficulty. The above
            list is a general guide for determining difficulty, but you should
            use your own judgement when deciding which tasks to sign up for.
          </p>
        </div>
      </section>
    </main>
  )
}
