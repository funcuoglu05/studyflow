import { Link } from 'react-router-dom'
import logo from '../../assets/StudyFlow-Logo.png'
import { PATHS } from '../../routes/paths'
import BrandSlogan from './BrandSlogan'
import FeatureItem from './FeatureItem'

// Alle Illustrationen haben dasselbe Format; feste Maße verhindern Layoutsprünge beim Laden.
const ILLUSTRATION_SIZE = Object.freeze({ width: 1022, height: 577 })

/** Logo plus entweder Untertitel mit Feature-Kacheln oder Slogan mit Illustration. */
export default function BrandPanel({ subtitle, features, featureVariant, illustration }) {
  return (
    <section className="flex flex-col items-center text-center">
      <Link
        to={PATHS.HOME}
        className="w-full max-w-[200px] rounded-lg focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-link/30 lg:max-w-[340px]"
      >
        <img src={logo} alt="StudyFlow" width={1024} height={915} className="h-auto w-full" />
      </Link>
      {illustration ? (
        <>
          <BrandSlogan />
          <img
            src={illustration}
            alt=""
            {...ILLUSTRATION_SIZE}
            className="mt-8 hidden h-auto w-full max-w-md lg:block"
          />
        </>
      ) : (
        <>
          <p className="mt-8 hidden max-w-md text-xl leading-relaxed text-ink-soft lg:block">{subtitle}</p>
          <ul className="mt-14 hidden justify-center gap-6 lg:flex">
            {features.map((feature) => (
              <FeatureItem key={feature.label} icon={feature.icon} label={feature.label} variant={featureVariant} />
            ))}
          </ul>
        </>
      )}
    </section>
  )
}
