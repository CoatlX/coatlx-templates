import { useState } from 'react';
import {
    useReactTable,
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    ColumnDef,
    SortingState,
    ColumnFiltersState,
} from '@tanstack/react-table';
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Search, ArrowUpDown } from 'lucide-react';

interface DataTableProps<TData, TValue> {
    columns: ColumnDef<TData, TValue>[];
    data: TData[];
    searchPlaceholder?: string;
    searchColumn?: string;
}

export default function DataTable<TData, TValue>({
    columns,
    data,
    searchPlaceholder = 'Buscar...',
    searchColumn,
}: DataTableProps<TData, TValue>) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);

    const table = useReactTable({
        data,
        columns,
        state: {
            sorting,
            columnFilters,
        },
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: {
            pagination: {
                pageSize: 5,
            },
        },
    });

    return (
        <div className="w-full flex flex-col gap-4">
            {/* Search Input */}
            {searchColumn && (
                <div className="relative w-full max-w-sm">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-neutral-400">
                        <Search className="h-4 w-4" />
                    </span>
                    <input
                        placeholder={searchPlaceholder}
                        value={(table.getColumn(searchColumn)?.getFilterValue() as string) ?? ''}
                        onChange={(event) =>
                            table.getColumn(searchColumn)?.setFilterValue(event.target.value)
                        }
                        className="w-full pl-9 pr-4 py-2 border-2 border-neutral-200 focus:outline-none focus:border-brand-primary text-sm bg-white font-medium text-neutral-800 transition-colors placeholder:text-neutral-400 rounded-none"
                    />
                </div>
            )}

            {/* Table Container */}
            <div className="overflow-hidden border-2 border-neutral-200 bg-white">
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-neutral-200 text-sm text-left">
                        <thead className="bg-neutral-50 border-b border-neutral-200">
                            {table.getHeaderGroups().map((headerGroup) => (
                                <tr key={headerGroup.id}>
                                    {headerGroup.headers.map((header) => (
                                        <th 
                                            key={header.id} 
                                            className="px-6 py-3.5 font-bold uppercase tracking-wider text-xs text-neutral-500 select-none"
                                        >
                                            {header.isPlaceholder ? null : (
                                                <div
                                                    className={`flex items-center gap-1.5 ${
                                                        header.column.getCanSort() 
                                                            ? 'cursor-pointer hover:text-neutral-800 transition-colors' 
                                                            : ''
                                                    }`}
                                                    onClick={header.column.getToggleSortingHandler()}
                                                >
                                                    {flexRender(
                                                        header.column.columnDef.header,
                                                        header.getContext()
                                                    )}
                                                    {header.column.getCanSort() && (
                                                        <ArrowUpDown className="h-3.5 w-3.5 text-neutral-400 group-hover:text-neutral-600" />
                                                    )}
                                                </div>
                                            )}
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>
                        <tbody className="divide-y divide-neutral-200 bg-white">
                            {table.getRowModel().rows?.length ? (
                                table.getRowModel().rows.map((row) => (
                                    <tr 
                                        key={row.id} 
                                        className="hover:bg-neutral-50/70 transition-colors"
                                    >
                                        {row.getVisibleCells().map((cell) => (
                                            <td 
                                                key={cell.id} 
                                                className="px-6 py-4 text-neutral-800 font-medium whitespace-nowrap"
                                            >
                                                {flexRender(
                                                    cell.column.columnDef.cell,
                                                    cell.getContext()
                                                )}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            ) : (
                                <tr>
                                    <td 
                                        colSpan={columns.length} 
                                        className="px-6 py-12 text-center text-neutral-500 font-medium"
                                    >
                                        No se encontraron resultados disponibles.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Pagination Controls */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 py-2 border-t border-neutral-100 mt-2">
                <div className="flex items-center gap-6">
                    <span className="text-xs font-semibold text-neutral-500">
                        Página <span className="font-bold text-neutral-800">{table.getState().pagination.pageIndex + 1}</span> de{' '}
                        <span className="font-bold text-neutral-800">{table.getPageCount()}</span>
                    </span>
                    <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-neutral-500">Mostrar</span>
                        <select
                            value={table.getState().pagination.pageSize}
                            onChange={(e) => {
                                table.setPageSize(Number(e.target.value));
                            }}
                            className="bg-white border-2 border-neutral-200 text-xs font-bold text-neutral-700 py-1 px-2 focus:outline-none focus:border-brand-primary transition-colors rounded-none"
                        >
                            {[5, 10, 20, 30, 50].map((pageSize) => (
                                <option key={pageSize} value={pageSize}>
                                    {pageSize}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="flex items-center gap-1">
                    <button
                        onClick={() => table.setPageIndex(0)}
                        disabled={!table.getCanPreviousPage()}
                        className="p-2 border-2 border-neutral-200 text-neutral-600 disabled:opacity-40 hover:bg-neutral-50 disabled:hover:bg-transparent transition-colors rounded-none"
                        title="Primera Página"
                    >
                        <ChevronsLeft className="h-4 w-4" />
                    </button>
                    <button
                        onClick={() => table.previousPage()}
                        disabled={!table.getCanPreviousPage()}
                        className="p-2 border-2 border-neutral-200 text-neutral-600 disabled:opacity-40 hover:bg-neutral-50 disabled:hover:bg-transparent transition-colors rounded-none"
                        title="Página Anterior"
                    >
                        <ChevronLeft className="h-4 w-4" />
                    </button>
                    <button
                        onClick={() => table.nextPage()}
                        disabled={!table.getCanNextPage()}
                        className="p-2 border-2 border-neutral-200 text-neutral-600 disabled:opacity-40 hover:bg-neutral-50 disabled:hover:bg-transparent transition-colors rounded-none"
                        title="Página Siguiente"
                    >
                        <ChevronRight className="h-4 w-4" />
                    </button>
                    <button
                        onClick={() => table.setPageIndex(table.getPageCount() - 1)}
                        disabled={!table.getCanNextPage()}
                        className="p-2 border-2 border-neutral-200 text-neutral-600 disabled:opacity-40 hover:bg-neutral-50 disabled:hover:bg-transparent transition-colors rounded-none"
                        title="Última Página"
                    >
                        <ChevronsRight className="h-4 w-4" />
                    </button>
                </div>
            </div>
        </div>
    );
}
