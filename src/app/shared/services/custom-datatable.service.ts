// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * Servicio que implementa funcionalidades de tabla de datos personalizada
 * con capacidades de ordenamiento, paginación y búsqueda.
 */
import { HelperService } from '@shared/services/helper.service'
import { inject, Injectable } from '@angular/core'
import { parse } from '@formkit/tempo'

@Injectable({
    providedIn: 'root',
})
export class CustomDatatableService<T> {
    /** Servicio de ayuda para operaciones auxiliares */
    public helperService: HelperService = inject(HelperService)

    /**
     * Verifica si la columna es ordenable
     * @param column - Columna a verificar
     * @param exludeColumns - Columnas excluidas
     * @returns - Si la columna es ordenable
     */
    public isSortableColumn({
        column,
        exludeColumns,
    }: {
        column: string
        exludeColumns: string[]
    }): boolean {
        return !exludeColumns.includes(column)
    }

    /**
     * Pagina los datos según el número de página y el tamaño de página
     * @param pageNumber - Número de página
     * @param pageSize - Tamaño de página
     */
    public getTotalPages({
        dataLength,
        pageSize,
    }: {
        dataLength: number
        pageSize: number
    }): number {
        return Math.ceil(dataLength / pageSize)
    }

    /**
     * Devuelve los datos de la página actual para mostrarlos en la tabla textualmente
     * @param currentPage - Número de página actual
     * @param pageSize - Tamaño de página
     * @param dataLength - Longitud de los datos
     * @returns {start, end, total} - Datos de la página actual
     */
    public getPageData({
        currentPage,
        pageSize,
        dataLength,
    }: {
        currentPage: number
        pageSize: number
        dataLength: number
    }): { start: number; end: number; total: number } {
        const start = currentPage * pageSize + 1

        const current = (currentPage + 1) * pageSize

        const end = Math.min(current, dataLength)

        return {
            start,
            end,
            total: dataLength,
        }
    }

    /**
     * Pagina los datos según el número de página y el tamaño de página
     * @param data - Datos a paginar
     * @param currentPage - Número de página
     * @param pageSize - Tamaño de página
     */
    public paginateData({
        data,
        currentPage,
        pageSize,
    }: {
        data: T[]
        currentPage: number
        pageSize: number
    }): T[] {
        const start = currentPage * pageSize

        const end = start + pageSize

        return data.slice(start, end)
    }

    /**
     * Filtra los datos según el término de búsqueda
     * @param target - Elemento input que contiene el término de búsqueda
     * @param data - Datos a filtrar
     * @param columnsToFilter - Columnas en las que buscar
     */
    public filterData({
        target,
        data,
        columnsToFilter,
    }: {
        target: HTMLInputElement
        data: T[]
        columnsToFilter: (keyof T)[]
    }): T[] {
        const searchTerm = this.helperService.normalizeText({
            text: target.value.trim(),
        })

        if (searchTerm.length === 0) {
            return [...data]
        }

        return data.filter((element: T) =>
            columnsToFilter.some((column) => {
                const value = this.helperService.normalizeText({
                    text: String(element[column] ?? '').trim(),
                })

                return value.includes(searchTerm)
            }),
        )
    }

    /**
     * Ordena los datos según la columna especificada
     * @param column - Columna por la cual ordenar
     * @param data - Datos a ordenar
     */
    public sortData({
        column,
        data,
        sortDirection = null,
        sortColumn = null,
    }: {
        column: keyof T
        data: T[]
        sortDirection?: 'asc' | 'desc' | null
        sortColumn?: keyof T | null
    }) {
        const sortedDirection =
            sortColumn === column
                ? sortDirection === 'asc'
                    ? 'desc'
                    : null
                : 'asc'

        const sortedColumn = sortedDirection ? column : null

        if (!sortedDirection) {
            return {
                data,
                sortDirection: sortedDirection as 'asc' | 'desc' | null,
                sortColumn: sortedColumn as keyof T | null,
            }
        }

        const sortedData = data.sort((a: any, b: any) => {
            const isDateColumn = column === 'fecha'

            const parseDate = (dateStr: string) =>
                parse({
                    date: dateStr,
                    format: 'DD/MM/YYYY',
                    locale: 'es-MX',
                })

            const valueA = isDateColumn
                ? parseDate(a[column]).getTime()
                : a[column]

            const valueB = isDateColumn
                ? parseDate(b[column]).getTime()
                : b[column]

            if (typeof valueA === 'number' && typeof valueB === 'number') {
                return sortedDirection === 'asc'
                    ? valueA - valueB
                    : valueB - valueA
            }

            const strA = this.helperService.normalizeText({
                text: String(valueA),
            })

            const strB = this.helperService.normalizeText({
                text: String(valueB),
            })

            return sortedDirection === 'asc'
                ? strA.localeCompare(strB)
                : strB.localeCompare(strA)
        })

        return {
            data: sortedData,
            sortDirection: sortedDirection as 'asc' | 'desc' | null,
            sortColumn: sortedColumn as keyof T | null,
        }
    }
}
