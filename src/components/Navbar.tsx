"use client"

import Image from 'next/image';
import Link from 'next/link';
import MobileNav from './MobileNav';
import UserButton from '@/components/User-button';
// import { Button } from './ui/button';

type NavbarProps = {
  // When false, hides the desktop navigation links (keeps logo and user button).
  showDesktopNavLinks?: boolean;
};

const Navbar = ({ showDesktopNavLinks = true }: NavbarProps) => {
  // return (
  //   <nav className="flex-between z-50 sticky top-0 w-full bg-slate-100 px-4 sm:px-6 lg:px-8 py-2 lg:py-3">
  //     <Link href="/" className="flex items-center gap-1">
  //       <Image
  //         src="/icons/logo.png"
  //         width={40}
  //         height={40}
  //         alt="Logo"
  //         className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-14 lg:h-14 xl:w-16 xl:h-16 object-contain"
  //       />
  //       <span className="hidden sm:block text-azul-2 font-bold text-lg md:text-xl lg:text-2xl ml-2">
  //         TôIndo
  //       </span>
  //     </Link>
  //     <div className="flex-between gap-3 sm:gap-5">
        
  //      <SessionProvider>
  //        <UserButton />
  //      </SessionProvider>
      
  //       <MobileNav />
  //     </div>
  //   </nav>
  // );
  return (
    <nav className="sticky top-0 z-50 w-full bg-gray-800">
      <div className="mx-auto px-4">
        <div className='flex h-16 items-center justify-between'>
          {/* Logo */}
          <Link href="/" className="flex items-center gap-1">
            <Image
              src="/icons/logo.png"
              width={56}  // Tamanho base para o Next.js
              height={56}
              alt="Logo"
              priority    // Carrega a logo com prioridade
              quality={100} // Máxima qualidade
            />
            <span className="hidden sm:block text-azul-2 font-bold text-lg md:text-xl lg:text-2xl ml-2">
              TôIndo
            </span>
          </Link>

          {/* nav e auth para desktop (md pra cima) */}
          <div className="hidden md:flex md:items-center md:gap-8">
            {/* Links de navegação (somente quando não há Sidebar em desktop) */}
            {showDesktopNavLinks && (
              <>
                <Link href="/home" className="text-sm font-medium text-white hover:text-slate-400 transition-colors">
                  Home
                </Link>
                <Link href="/about" className="text-sm font-medium text-white hover:text-slate-400 transition-colors">
                  Sobre
                </Link>
                <Link href="/contact" className="text-sm font-medium text-white hover:text-slate-400 transition-colors">
                  Contato
                </Link>
              </>
            )}

            {/* Botão do usuário para desktop */}
            <UserButton />
          </div>

          {/* menu e auth para mobile */}
          <div className="flex items-center gap-4 md:hidden">
            <UserButton />
            <MobileNav />
          </div>

        </div>
      </div>
    </nav>
  )
};

export default Navbar;
