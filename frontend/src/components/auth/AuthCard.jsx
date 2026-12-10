import { Link } from 'react-router-dom'

export default function AuthCard({ title, subtitle, icon, footer, children }) {
  return (
    <section
      aria-labelledby="auth-card-title"
      className="mx-auto w-full max-w-xl rounded-card border border-border-soft bg-white/85 px-6 py-8 shadow-card backdrop-blur sm:px-12"
    >
      <header className="text-center">
        {icon && <div className="mb-4 flex justify-center">{icon}</div>}
        <h1 id="auth-card-title" className="text-4xl font-extrabold text-ink sm:text-title">
          {title}
        </h1>
        <p className="mt-3 text-base text-ink-soft">{subtitle}</p>
        <div className="mx-auto mt-4 h-[3px] w-[110px] rounded-full bg-linear-to-r from-brand-purple to-brand-teal" />
      </header>

      <div className="mt-6">{children}</div>

      {footer && (
        <p className="mt-6 text-center text-ink-soft">
          {footer.text}{' '}
          <Link
            to={footer.to}
            className="ml-2 rounded font-bold text-link hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-link/40"
          >
            {footer.linkLabel}
          </Link>
        </p>
      )}
    </section>
  )
}
