import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useSession, signOut } from "next-auth/react";
import { Loader } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { ChevronDown } from "lucide-react";

const UserButton = () => {
  const { data: session, status } = useSession();

  if (status === "loading") {
    // Evita piscar o botão "Entrar" durante a hidratação
    return (
      <div className="flex justify-end p-2 sm:p-4">
        <Loader className="h-5 w-5 animate-spin text-azul-2" />
      </div>
    );
  }

  const fullName = (session?.user?.name || "").trim();
  const rawFirstName = fullName ? fullName.split(/\s+/)[0] : "";
  const toNameCase = (s: string) => (s ? s.charAt(0).toUpperCase() + s.slice(1).toLowerCase() : "");
  const firstName = toNameCase(rawFirstName);
  const avatarFallback = (rawFirstName[0] || "?").toUpperCase();

 const handleSignOut = async () => {
    await signOut({ callbackUrl: '/' });
  };

  return (
    <nav>
      {session ? (
        <DropdownMenu modal={false}>
          <DropdownMenuTrigger className="outline-none relative float-right p-1 sm:p-2 hover:cursor-pointer">
            <div className="flex gap-1 sm:gap-2 items-center">
              <Avatar className="w-7 h-7 sm:w-8 sm:h-8 md:w-9 md:h-9 lg:w-10 lg:h-10 hover:opacity-75 transition">
                <AvatarImage
                  className="w-full h-full hover:opacity-75 transition"
                  src={session.user?.image || undefined}
                />
                <AvatarFallback className="bg-green-600 text-xs sm:text-sm">
                  {avatarFallback}
                </AvatarFallback>
              </Avatar>
              {/* Mostrar nome apenas em telas médias e maiores */}
              <span className="text-white hidden md:block text-xs sm:text-sm font-semibold whitespace-nowrap">
                Olá, {firstName || "Usuário"}
              </span>
            </div>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" side="bottom" className="w-32 sm:w-40 bg-azul-2">
            <DropdownMenuItem className="h-8 sm:h-10 cursor-pointer hover:bg-dark-2 hover:text-white focus:bg-sky-900 focus:text-white text-xs sm:text-sm" onClick={() => handleSignOut()}>
              Sair
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      ) : (
        <div className="flex justify-end p-2 sm:p-4 gap-2 sm:gap-4">
          {/* login */}
          <Link href="/sign-in">
            <Button className="bg-azul-2 text-white cursor-pointer hover:bg-azul-1 text-xs sm:text-sm px-3 sm:px-4 py-1 sm:py-2 h-7 sm:h-auto">
              Entrar
            </Button>
          </Link>
          {/* cadastro */}
          {/* <Link href="/sign-up" className="hover:cursor-pointer">
            <Button className="bg-azul-2 text-white cursor-pointer hover:bg-azul-1 text-xs sm:text-sm px-2 sm:px-4 py-1 sm:py-2 h-7 sm:h-auto">
              Cadastrar
            </Button>
          </Link> */}
        </div>
      )}
    </nav>
  );
};

export default UserButton;
