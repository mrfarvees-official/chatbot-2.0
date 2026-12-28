import Link from "next/link"

export default function Header() {
  return (
    <div>
      <header className='bg-emerald-200  px-6 py-2'>
        <div className='flex justify-between'>
            <div>
                <span>{process.env.NEXT_PUBLIC_APP}</span>
            </div>
            <div>
                <ul className="no-underline list-none flex items-center gap-4 p-0 m-0">
                    <li>
                        <nav>
                            <Link href={"#"}>Link 1</Link>                            
                        </nav>
                    </li>
                    <li>
                        <nav>
                            <Link href={"#"}>Link 2</Link>                            
                        </nav>
                    </li>
                    <li>
                        <nav>
                            <Link href={"#"}>Link 3</Link>                            
                        </nav>
                    </li>
                </ul>
            </div>
        </div>
      </header>
    </div>
  )
}
