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
            To begin, sign up for an account and set your location so that you can
            get listings relevant to you. Next, visit the Posts page to see what
            listings are available. If one looks good to you, you can sign up for
            it.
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
          We are a team of 4 people: Parker Close, Lee Howard, Adrianna Jewell,
          and Kong Meng Xiong.
        </p>
        <ul grid-template-columns='repeat(4, 1fr)'>
          <li>
            <img src="app/help/Suffer.png" alt="suffer"></img>
          </li>
          <li>
            <img src="/help/Suffer.png" alt="suffer"></img>
          </li>
          <li>
            <img src="help/Suffer.png" alt="suffer"></img>
          </li>
          <li>
            <img src="help/Suffer.png" alt="suffer"></img>
          </li>
        </ul>
        
      </section>
      <section>
        <h2>FAQ</h2>
        <div>
          <h3 className="hero__lede">What are the various difficulty levels?</h3>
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
              Hard: Tasks that can be completed in 3-5 hours and/or require a high
              amount of physical labor.
            </li>
            <li>
              Extra Hard: Tasks that can be completed in 5 or more hours and/or 
              require strenuous physical labor.
            </li>
          </ol>
          <p>
            Required skills for a task may also affect its difficulty. The above 
            list is a general guide for determining difficulty, but you should use
            your own judgement when deciding which tasks to sign up for.
          </p>
        </div>
      </section>
    </main>
  )
}
