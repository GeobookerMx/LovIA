import { ExternalLink } from 'lucide-react'

const evidence = [
  {
    number: '43 estudios',
    title: 'La calidad de la relación se observa en lo que construyen juntos',
    description: 'Un análisis de 11,196 parejas encontró que el compromiso percibido, el aprecio y la forma de vivir el conflicto estaban entre los indicadores más consistentes de calidad relacional. El estudio no ofrece una fórmula para predecir si una pareja concreta funcionará.',
    source: 'Joel y colaboradores, PNAS, 2020',
    href: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC7431040/',
  },
  {
    number: '2 estudios',
    title: 'Un cuestionario no puede elegir por ti',
    description: 'En dos estudios de citas rápidas, más de 100 medidas personales tomadas antes de los encuentros no lograron predecir la atracción particular entre dos personas. El resultado se refiere a esos encuentros breves; no prueba que conversar y conocer a alguien carezca de valor.',
    source: 'Joel, Eastwick y Finkel, Psychological Science, 2017',
    href: 'https://journals.sagepub.com/doi/full/10.1177/0956797617714580',
  },
  {
    number: '155,254',
    title: 'Divorcios registrados en México en 2025',
    description: 'INEGI registró 31.6 divorcios por cada 100 matrimonios celebrados ese año. Es una comparación entre registros del mismo año: no significa que 31.6 % de las parejas recién casadas se divorciarán ni explica las causas de cada separación.',
    source: 'INEGI, Estadística de Divorcios 2025',
    href: 'https://www.inegi.org.mx/app/saladeprensa/noticia/11248',
  },
]

export default function RelationshipEvidence() {
  return (
    <section className="journey-page__panel journey-page__evidence" aria-labelledby="journey-evidence-title">
      <p className="journey-page__eyebrow">Elegir con intención</p>
      <h2 id="journey-evidence-title">¿Por qué conversar antes de elegir?</h2>
      <p>Conocer los valores, los límites y la manera de afrontar desacuerdos ayuda a hacer preguntas más claras. Ninguna estadística puede decidir por ti.</p>
      <div className="journey-page__facts">
        {evidence.map((item) => <article key={item.number} className="journey-page__fact">
          <strong>{item.number}</strong>
          <h3>{item.title}</h3>
          <p>{item.description}</p>
          <a href={item.href} target="_blank" rel="noopener noreferrer">Fuente: {item.source} <ExternalLink size={14} aria-hidden="true" /></a>
        </article>)}
      </div>
      <blockquote>«La calidad de nuestras relaciones determina la calidad de nuestras vidas».</blockquote>
      <p className="journey-page__quote-credit">Esther Perel, psicoterapeuta. Traducción libre de una <a href="https://www.estherperel.com/blog/letters-from-esther-67-the-work-between-us" target="_blank" rel="noopener noreferrer">frase publicada por la autora</a>.</p>
      <blockquote>«La confianza se construye en momentos muy pequeños».</blockquote>
      <p className="journey-page__quote-credit">John Gottman, psicólogo. Traducción libre de una <a href="https://www.gottman.com/blog/financial-infidelity-keeping-the-peace/" target="_blank" rel="noopener noreferrer">frase atribuida a él por The Gottman Institute</a>.</p>
      <p><strong>Para reflexionar:</strong> ¿Qué conversación te ayudaría a conocer mejor cómo alguien expresa aprecio, desacuerdos y compromiso?</p>
    </section>
  )
}
