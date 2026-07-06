const links = ['Products', 'Solutions', 'Why Atlassian', 'Resources', 'Enterprise']

export function Navbar() {
  return (
    <nav className="flex h-14 items-center justify-between border-b border-fog-white bg-white px-200 font-text">
      <div className="flex items-center gap-100 font-bold text-midnight-navy">
        <span className="h-0 w-0 border-x-8 border-b-[14px] border-x-transparent border-b-atlassian-blue" />
        Atlassian
      </div>
      <ul className="flex list-none gap-300 p-0 m-0">
        {links.map((link) => (
          <li key={link} className="text-caption text-midnight-navy">
            {link}
          </li>
        ))}
      </ul>
      <a className="text-caption font-medium text-atlassian-blue" href="#">
        Sign in
      </a>
    </nav>
  )
}
