"use client"

import Link from "next/link";
import Image from "next/image";
import { SessionProvider } from "next-auth/react";
import UserButton from "./User-button";
import MobileNav from "./MobileNav";

const NavbarEvents = () => {
    return (
        <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-neutral-100">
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
                        {/* botao usuario para desktop */}
                        <SessionProvider>
                        <UserButton />
                        </SessionProvider>
                    </div>

                    {/* menu e auth para mobile */}
                    <div className="flex items-center gap-4 md:hidden">
                        <SessionProvider>
                        <UserButton />
                        </SessionProvider>
                        <MobileNav />
                    </div>

                </div>
            </div>
        </nav>
  )
}

export default NavbarEvents;