import '../styling/WhoAmI.css'
import profielFoto from '../assets/b1e7e934-c754-4eb7-a28b-8ee9f0ccdd05.jpeg'

export default function WhoAmI() {
  return (
    <>
      <h1><span lang="en">Who Am I</span></h1>
      <a href={profielFoto} target="_blank" rel="noreferrer">
        <img
          src={profielFoto}
          alt="Profiel foto van Daan de Maat. Daan heeft kort bruin haar, draagt een bril en heeft een baard zonder bakkenbaarden"
          width="150"
          height="200"
        />
      </a>
      <div>
        <p>
          Mijn naam is Daan de Maat en ik ben 22 jaar oud. Ik volg de opleiding
          tot software developer aan de Haagse Hogeschool.
          In mijn opleiding heb ik geleerd om te werken met verschillende programmeertalen en frameworks, zoals Java, Python, JavaScript en React. Ik heb ook ervaring met het werken in teamverband en het gebruik van versiebeheersystemen zoals Git.
        </p>
        <p>
          Ik woon in Den Haag en ben een enthousiaste software developer. Ik
          heb ervaring met werken met talen zoals python, javascript en java.
          Verder heb ik leren omgaan met programma's zoals Visual Paradigm,
          SQL, PowerBI en Trello.
        </p>
        <p>
          In mijn vrije tijd speel ik graag videogame of ben ik te vinden in
          mijn lokale sportschool. Ik vind het leuk om zowel samen met anderen
          te werken als even op mezelf te zijn en kan me makkelijk aanpassen
          aan veranderende situaties.
        </p>
      </div>
    </>
  )
}