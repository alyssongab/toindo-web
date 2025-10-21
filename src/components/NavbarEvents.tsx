"use client"

import Link from "next/link";
import Image from "next/image";
import { SessionProvider } from "next-auth/react";
import UserButton from "./User-button";
import MobileNav from "./MobileNav";

const NavbarEvents = () => {
    return (
        <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-neutral-100">
            <div className="container mx-auto px-4">
                <div className='flex h-16 items-center justify-between'>
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-1">
                        <Image
                        src="/icons/logo.png"
                        width={30}
                        height={30}
                        alt="Logo"
                        className="w-8 h-8 sm:w-10 sm:h-10 md:w-12 md:h-12 lg:w-14 lg:h-14 xl:w-16 xl:h-16 object-contain"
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