import { ReactNode } from "react"

type Props = {
    children: ReactNode
}

const AuthLayout = ({children}: Props) => {
    return(
        <div className="min-h-screen bg-amber-700 flex items-center justify-center">
            {children}
        </div>
    )
}

export default AuthLayout;