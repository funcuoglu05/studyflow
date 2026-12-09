import logo from '../../assets/StudyFlow-Logo.png'
import FeatureItem from './FeatureItem'

export default function BrandPanel({ subtitle, features, featureVariant }) {
  return (
    <section className="flex flex-col items-center text-center">
      <img
        src={logo}
        alt="StudyFlow"
        width={1024}
        height={915}
        className="h-auto w-full max-w-[200px] lg:max-w-[340px]"
      />
      <p className="mt-8 hidden max-w-md text-xl leading-relaxed text-ink-soft lg:block">{subtitle}</p>
      <ul className="mt-14 hidden justify-center gap-6 lg:flex">
        {features.map((feature) => (
          <FeatureItem key={feature.label} icon={feature.icon} label={feature.label} variant={featureVariant} />
        ))}
      </ul>
    </section>
  )
}
