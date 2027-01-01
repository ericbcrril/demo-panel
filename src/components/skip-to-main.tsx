export function SkipToMain() {
  return (
    <a
      className={`fixed inset-s-4 z-999 -translate-y-52 bg-primary px-4 py-3 text-sm font-medium whitespace-nowrap text-primary-foreground opacity-95 shadow-sm transition duration-200 hover:bg-primary/90 focus:translate-y-3 focus:transform focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2`}
      href='#content'
    >
      Saltar al contenido principal
    </a>
  )
}
