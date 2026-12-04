import {
    BlockStateProvider,
    type BlockState,
} from "@/components/patterns/block-state";
import {
    Stat,
    StatChange,
    StatGroup,
    StatLabel,
    StatValue,
    getStatPlaceholders,
} from "@/components/patterns/stat-group";
import { ChartPanel2Header } from "@/components/sections/analytics/chart-panel-02/chart-panel2-header";
import { Card, CardContent } from "@/components/ui/card";
import { ChartPlaceholder } from "@/components/ui/chart";

interface ChartPanel2PlaceholderProps {
    description: string;
    errorMessage?: string;
    placeholders: number;
    state: BlockState;
    title: string;
}

export const ChartPanel2Placeholder = ({
    description,
    errorMessage,
    placeholders,
    state,
    title,
}: ChartPanel2PlaceholderProps) => (
    <BlockStateProvider errorMessage={errorMessage} state={state}>
        <Card>
            <CardContent>
                <section className="@container flex flex-col gap-4">
                    <ChartPanel2Header
                        description={description}
                        title={title}
                    />
                    <StatGroup className="grid-cols-2 gap-x-6 gap-y-3 @xl:grid-cols-3">
                        {getStatPlaceholders(placeholders).map((metric) => (
                            <Stat key={metric.key}>
                                <StatLabel />
                                <StatValue className="text-3xl @2xl:text-4xl" />
                                <StatChange
                                    className="text-xs"
                                    metric={metric}
                                    variant="short"
                                />
                            </Stat>
                        ))}
                    </StatGroup>
                    <ChartPlaceholder className="mt-1" height={240} />
                </section>
            </CardContent>
        </Card>
    </BlockStateProvider>
);
