import { Archivo, Chivo_Mono } from "next/font/google";

const archivo = Archivo({
    subsets: ["latin", "latin-ext"],
    variable: "--font-archivo",
    display: "swap",
});

const chivoMono = Chivo_Mono({
    subsets: ["latin", "latin-ext"],
    variable: "--font-chivo-mono",
    display: "swap",
});

export const FONT_VARIABLES = `${archivo.variable} ${chivoMono.variable}`;
