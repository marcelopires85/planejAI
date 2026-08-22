import { useEffect, useState, type PropsWithChildren } from "react";
import { ThemeContext } from "./ThemeContext";

type Theme = "light" | "dark";

export function ThemeProvider({ children }: PropsWithChildren) {
    const [theme, setTheme] = useState<Theme>(() => {
        try {
            const localStorageTheme = localStorage.getItem('theme') as Theme | null

            if (localStorageTheme) {
                return localStorageTheme
            }

            const systemPreferDark = window.matchMedia(
                '(prefers-color-scheme: dark)',
            ).matches

            return systemPreferDark ? 'dark' : 'light'
        } catch {
            // localStorage/matchMedia podem ser bloqueados em contextos de terceiros (ex: preview remoto)
            return 'light'
        }
    }) 

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme)

        try {
            localStorage.setItem('theme', theme)
        } catch {
            // ignora falha de escrita quando localStorage está indisponível
        }
    }, [theme])
   
    const toggleTheme = () => {
        setTheme((currentTheme) => (currentTheme === 'light' ? 'dark' : 'light' ))
    }

    return (
        <ThemeContext.Provider value={{theme, toggleTheme}}>
            {children}
            </ThemeContext.Provider>
    )

} 