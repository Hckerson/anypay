import { DesignGroup } from "@/components/design/design-group";
import { DesignSection } from "@/components/design/design-section";
import { EmptyState, EmptyStateDescription, EmptyStateHeader, EmptyStateTitle } from "@/components/patterns/empty-state";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { CARD_VARIANTS, DESIGN_COPY, EXAMPLE_ROWS } from "@/lib/design/copy";
import { DESIGN_EXAMPLE, DESIGN_TILES } from "@/lib/ui/design-page";

export function DesignSurfaces() {
    const copy = DESIGN_COPY.sections.surfaces;
    return (
        <DesignSection id="surfaces" title={copy.title} note={copy.note}>
            <DesignGroup title="Card">
                <div className={DESIGN_TILES}>
                    {CARD_VARIANTS.map((variant) => (
                        <Card key={variant} variant={variant}>
                            <CardHeader>
                                <CardTitle>{variant}</CardTitle>
                                <CardDescription>Card surface on the shared depth tokens.</CardDescription>
                            </CardHeader>
                        </Card>
                    ))}
                </div>
            </DesignGroup>
            <DesignGroup title="Table">
                <Card>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Payer</TableHead>
                                <TableHead>Bill</TableHead>
                                <TableHead>Amount</TableHead>
                                <TableHead>Status</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {EXAMPLE_ROWS.map((row, index) => (
                                <TableRow key={row.name} data-state={index === 1 ? "selected" : undefined}>
                                    <TableCell>{row.name}</TableCell>
                                    <TableCell>{row.bill}</TableCell>
                                    <TableCell className="tabular-nums">
                                        <span className="inline-flex items-center gap-2">
                                            {row.amount}
                                            <span className={DESIGN_EXAMPLE}>{DESIGN_COPY.example}</span>
                                        </span>
                                    </TableCell>
                                    <TableCell>
                                        <Badge variant={row.tone === "neutral" ? "secondary" : row.tone}>{row.status}</Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </Card>
            </DesignGroup>
            <DesignGroup title="Skeleton and separator">
                <div className="flex max-w-md flex-col gap-3">
                    <Skeleton className="h-4 w-2/3" />
                    <Skeleton className="h-4 w-1/2" />
                    <Separator />
                    <Skeleton className="h-9 w-32 rounded-full" />
                </div>
            </DesignGroup>
            <DesignGroup title="Empty state">
                <div className="grid gap-4 md:grid-cols-2">
                    <EmptyState variant="card">
                        <EmptyStateHeader>
                            <EmptyStateTitle>No bills yet</EmptyStateTitle>
                            <EmptyStateDescription>Card variant on level 1.</EmptyStateDescription>
                        </EmptyStateHeader>
                    </EmptyState>
                    <EmptyState variant="compact">
                        <EmptyStateHeader>
                            <EmptyStateTitle>Nothing to review</EmptyStateTitle>
                            <EmptyStateDescription>Compact variant, 12px radius.</EmptyStateDescription>
                        </EmptyStateHeader>
                    </EmptyState>
                </div>
            </DesignGroup>
        </DesignSection>
    );
}
