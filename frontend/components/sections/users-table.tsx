"use client";

import { AnimatePresence } from "motion/react";
import { UserSortHeader } from "@/components/features/user-sort-header";
import { UserTableRow } from "@/components/features/user-table-row";
import { Checkbox } from "@/components/ui/checkbox";
import { Table, TableBody, TableCaption, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { USERS_COPY } from "@/lib/dashboard/users-copy";
import type { ConsoleUser, UserRowActions, UsersQuery } from "@/lib/types/users";
import { DEVL_HIT } from "@/lib/ui/admin-users";

type UsersTableProps = {
    rows: ConsoleUser[];
    query: UsersQuery;
    currentUserId: string;
    selected: string[];
    allChecked: boolean;
    someChecked: boolean;
    reduce: boolean;
    actions: UserRowActions;
    onSelectAll: (on: boolean) => void;
    onNavigate: (href: string) => void;
};

const ariaSort = (query: UsersQuery, column: string) => (query.sort === column ? (query.order === "asc" ? "ascending" : "descending") : "none");

export function UsersTable({ rows, query, currentUserId, selected, allChecked, someChecked, reduce, actions, onSelectAll, onNavigate }: UsersTableProps) {
    const copy = USERS_COPY.table;
    return (
        <div className="hidden @3xl:block">
            <Table className="min-w-[860px] table-fixed [&_tr]:border-foreground/8 dark:[&_tr]:border-foreground/6">
                <TableCaption className="sr-only">{copy.caption}</TableCaption>
                <TableHeader>
                    <TableRow className="bg-muted/30 text-caption text-muted-foreground hover:bg-muted/30 [&_th]:h-9 [&_th]:text-caption [&_th]:font-medium [&_th]:text-muted-foreground">
                        <TableHead scope="col" aria-sort={ariaSort(query, "name")} className="ps-4 has-[[role=checkbox]]:w-auto first:has-[[role=checkbox]]:pe-4">
                            <div className="flex items-center gap-3">
                                <Checkbox aria-label={copy.selectAll} checked={allChecked} indeterminate={someChecked} className={DEVL_HIT} onCheckedChange={onSelectAll} />
                                <UserSortHeader column="name" label={copy.user} query={query} onNavigate={onNavigate} />
                            </div>
                        </TableHead>
                        <TableHead scope="col" className="w-32">{copy.role}</TableHead>
                        <TableHead scope="col" className="w-28">{copy.status}</TableHead>
                        <TableHead scope="col" className="w-20">{copy.twoFactor}</TableHead>
                        <TableHead scope="col" className="w-44">{copy.teams}</TableHead>
                        <TableHead scope="col" aria-sort={ariaSort(query, "lastActive")} className="w-28">
                            <UserSortHeader column="lastActive" label={copy.lastActive} query={query} onNavigate={onNavigate} />
                        </TableHead>
                        <TableHead scope="col" className="w-14 pe-3">
                            <span className="sr-only">{copy.actions}</span>
                        </TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    <AnimatePresence initial={false}>
                        {rows.map((user) => (
                            <UserTableRow key={user.id} user={user} self={user.id === currentUserId} selected={selected.includes(user.id)} reduce={reduce} actions={actions} />
                        ))}
                    </AnimatePresence>
                </TableBody>
            </Table>
        </div>
    );
}
