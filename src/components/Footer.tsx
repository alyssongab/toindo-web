import Image from "next/image"
import Link from "next/link"
import { Github, Instagram, Linkedin, Twitter } from "lucide-react"

const Footer = () => {
  const year = new Date().getFullYear()

  return (
    <footer className="mt-auto border-t border-dark-1 bg-slate-900 text-slate-300">
      <div className="wrapper px-4 py-8">
        <div className="grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Marca + descrição */}
          <div>
            <Link href="/" className="inline-flex items-center gap-3">
              <Image
                src="/icons/logo.png"
                alt="TôIndo"
                width={40}
                height={40}
                className="rounded-md"
              />
              <span className="text-base font-semibold text-slate-100">TôIndo</span>
            </Link>
            <p className="mt-3 text-sm text-slate-400">
              Organize, conecte e divirta-se com eventos da sua comunidade.
            </p>

            <div className="mt-4 flex items-center gap-3">
              <Link href="#" aria-label="Twitter" className="text-slate-400 hover:text-slate-100">
                <Twitter className="h-4 w-4" />
              </Link>
              <Link href="#" aria-label="Instagram" className="text-slate-400 hover:text-slate-100">
                <Instagram className="h-4 w-4" />
              </Link>
              <Link href="#" aria-label="LinkedIn" className="text-slate-400 hover:text-slate-100">
                <Linkedin className="h-4 w-4" />
              </Link>
              <Link href="#" aria-label="GitHub" className="text-slate-400 hover:text-slate-100">
                <Github className="h-4 w-4" />
              </Link>
            </div>
          </div>

          {/* Produto */}
          <div>
            <h4 className="text-sm font-semibold text-slate-200">Produto</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="/home" className="text-slate-400 hover:text-slate-100">Explorar</Link></li>
              <li><Link href="#" className="text-slate-400 hover:text-slate-100">Criar evento</Link></li>
              <li><Link href="#" className="text-slate-400 hover:text-slate-100">Comunidades</Link></li>
              <li className="flex items-center gap-2">
                <Link href="#" className="text-slate-400 hover:text-slate-100">Planos</Link>
                <span className="rounded-full bg-azul-2/20 px-2 py-[2px] text-[10px] font-medium text-azul-2">Mock</span>
              </li>
            </ul>
          </div>

          {/* Recursos */}
          <div>
            <h4 className="text-sm font-semibold text-slate-200">Recursos</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><Link href="#" className="text-slate-400 hover:text-slate-100">Blog</Link></li>
              <li><Link href="#" className="text-slate-400 hover:text-slate-100">Central de ajuda</Link></li>
              <li><Link href="#" className="text-slate-400 hover:text-slate-100">Status</Link></li>
              <li className="flex items-center gap-2">
                <span className="text-slate-400">API</span>
                <span className="rounded-full bg-slate-800 px-2 py-[2px] text-[10px] text-slate-300">Em breve</span>
              </li>
            </ul>
          </div>

          {/* Contato */}
          <div>
            <h4 className="text-sm font-semibold text-slate-200">Contato</h4>
            <ul className="mt-3 space-y-2 text-sm">
              <li><span className="text-slate-400">toindo.contato@gmail.com</span></li>
              <li><span className="text-slate-400">Manaus, AM - Brasil</span></li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-slate-800 pt-6 text-xs sm:text-sm">
          <div className="flex flex-col-reverse items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-slate-400">© {year} TôIndo. Todos os direitos reservados.</p>
            <nav className="flex flex-wrap items-center gap-x-4 gap-y-2">
              <Link href="#" className="text-slate-400 hover:text-slate-100">Termos</Link>
              <Link href="#" className="text-slate-400 hover:text-slate-100">Privacidade</Link>
              <Link href="#" className="text-slate-400 hover:text-slate-100">Status</Link>
            </nav>
          </div>
        </div>
      </div>
    </footer>
  )
}

export default Footer