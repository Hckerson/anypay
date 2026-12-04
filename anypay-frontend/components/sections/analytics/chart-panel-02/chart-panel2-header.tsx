interface ChartPanel2HeaderProps {
    description: string;
    title: string;
}

export const ChartPanel2Header = ({
    description,
    title,
}: ChartPanel2HeaderProps) => (
    <header className="flex flex-col gap-0.5">
        <h2 className="font-semibold tracking-tight">{title}</h2>
        <p className="text-muted-foreground text-sm">{description}</p>
    </header>
);
