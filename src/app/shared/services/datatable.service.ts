// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { isBefore, isEqual, parse, isAfter } from '@formkit/tempo'
import { DataTable } from 'simple-datatables'
import { Injectable } from '@angular/core'

@Injectable({
    providedIn: 'root',
})
export class DatatableService {
    private labels = {
        perPage: '',
        noRows: 'No se encontraron registros',
        placeholder: 'Buscar...',
        info: 'Mostrando {start} a {end} de {rows}',
        noResults: 'No se encontraron resultados',
    }

    private classesDefault = {
        // TABLE
        table: 'min-w-full divide-y divide-gray-200 w-full rounded-lg border border-gray-200 text-center',
        headercontainer: 'bg-green-900 text-white',
        empty: 'px-3 py-2 rounded text-md w-full',
        sorter: 'px-1 py-1 transition-colors cursor-pointer',

        // OTHERS
        container: 'overflow-x-auto rounded-lg w-full border border-gray-50',
        wrapper: 'mx-auto bg-white rounded-xl',
    }

    private classesBottom = {
        // BOTTOM SECTION (Info + Pagination)
        bottom: 'flex flex-row justify-between items-center mt-2 w-full',
        info: 'ml-1 text-sm text-gray-700 whitespace-nowrap',
        pagination: 'flex gap-1',
        paginationList: 'flex items-center',
        paginationListItem: 'list-none',
        paginationListItemLink:
            'px-3 py-1 border border-gray-50 text-sm text-gray-700 hover:bg-gray-100 rounded-md transition-colors',
        active: 'rounded border border-green-200 bg-green-100 text-white !important',
        disabled: 'opacity-50 cursor-default',
    }

    private classesTop = {
        // TOP SECTION (Search + Dropdown)
        top: 'flex flex-row justify-between items-center mb-2 w-full gap-2',
        search: 'flex-1 max-w-full order-1',
        input: 'w-full p-2 border border-gray-300 rounded-lg',
        dropdown: 'flex items-center order-2 ml-1 mr-1',
        selector: 'rounded-lg border border-gray-300 text-sm px-2 py-2 w-20',
    }

    private instances = new Map<HTMLTableElement, DataTable>()

    private destroyDataTable(table: HTMLTableElement): void {
        const dt = this.instances.get(table)

        if (dt) {
            dt.destroy()
            this.instances.delete(table)
        }
    }

    public createDataTable({
        htmlElementTable,
        searchable = false,
        perPage = 5,
        perPageSelect = false,
        sortable = true,
        paging = true,
        data = [],
        columns,
        rowRender,
    }: {
        htmlElementTable: HTMLTableElement
        searchable?: boolean
        perPage?: number
        perPageSelect?: false | (number | [string, number])[]
        sortable?: boolean
        paging?: boolean
        data?: any
        columns?: any[]
        rowRender?: (rowValue: any, tr: any, index: number) => void
    }) {
        this.destroyDataTable(htmlElementTable)

        const dt = new DataTable(htmlElementTable, {
            searchable,
            perPage,
            perPageSelect,
            sortable,
            paging,
            labels: this.labels,
            classes: {
                ...((searchable || Array.isArray(perPageSelect)) &&
                    this.classesTop),
                ...this.classesDefault,
                ...(paging && this.classesBottom),
            },
            template: this.getTemplate,
            data,
            columns,
            rowRender,
        })

        this.instances.set(htmlElementTable, dt)

        return dt
    }

    public isSortable({
        header,
        toExclude,
        data,
    }: {
        header?: string
        toExclude?: string[]
        data: any[]
    }): boolean {
        const isNotEmpty = data.length > 1

        if (!header || !toExclude) {
            return isNotEmpty
        }

        const isNotIncludeElement = !toExclude?.includes(header!)

        return isNotEmpty && isNotIncludeElement
    }

    /**
     * Filtra los datos según un rango de fechas específico
     * @param fechaFin - Fecha final del rango de filtrado
     * @param fechaInicio - Fecha inicial del rango de filtrado
     * @param data - Conjunto de datos a filtrar
     * @returns Objeto con los resultados del filtrado y un indicador si la fecha final es anterior a la inicial
     */
    public filterDataByRangeDate({ fechaFin, fechaInicio, data }: any) {
        let filterData: any[] = []

        filterData = data.filter((element: any) => {
            const date = parse({
                date: element.fecha,
                format: 'DD/MM/YYYY',
                locale: 'es-MX',
            })

            const startDate = parse({
                date: fechaInicio,
                format: 'YYYY-MM-DD',
                locale: 'es-MX',
            })

            const endDate = parse({
                date: fechaFin,
                format: 'YYYY-MM-DD',
                locale: 'es-MX',
            })

            return (
                (isAfter(date, startDate) || isEqual(date, startDate)) &&
                (isBefore(date, endDate) || isEqual(date, endDate))
            )
        })

        return filterData
    }

    /**
     * Obtiene los índices de las columnas para un objeto dado
     * Útil para mantener la referencia de la posición de cada columna en la tabla
     *
     * @param target - Objeto base para obtener las columnas
     * @param source - Objeto adicional opcional para combinar columnas
     * @returns Objeto con los índices de cada columna
     */
    public getIndexColumns<T extends object>({
        target,
        source,
    }: {
        target: T
        source?: T
    }): any {
        let data = {}

        const keys = Object.keys(Object.assign(target, source ?? {}))

        keys.forEach((key, index) => {
            data = {
                ...data,
                [`${key}Index`]: index,
            }
        })

        return data
    }

    /**
     * Renderiza un checkbox en la tabla con un indicador visual (✅ o ☐)
     *
     * @param _rowIndex - Índice de la fila actual
     * @param data - Datos de la tabla
     * @param prop - Propiedad booleana a evaluar
     * @returns String HTML con el checkbox renderizado
     */
    public checkBoxRender({
        _rowIndex,
        data,
        prop,
    }: {
        _rowIndex: any
        data: any[]
        prop: string
    }): string {
        return `<span class="checkbox">${
            data[_rowIndex][prop] ? '✅' : '☐'
        }</span>`
    }

    /**
     * Genera la plantilla HTML para la estructura de la tabla
     * Incluye la sección superior (búsqueda y selector de registros por página),
     * el contenedor de la tabla y la sección inferior (paginación)
     *
     * @param options - Opciones de configuración de la tabla
     * @param dom - Elemento DOM de la tabla
     * @returns String con el HTML de la plantilla
     */
    public getTemplate(options: any, dom: any): string {
        return `
                <div class='${
                    options.classes.top
                } flex flex-col md:flex-row gap-2 md:gap-4'>
                    ${
                        options.paging && options.perPageSelect
                            ? `<div class='${options.classes.dropdown} w-full md:w-auto mt-2 md:mt-0'>
                            <label class='flex items-center gap-2'>
                                <select class='${options.classes.selector} w-full md:w-32 focus:ring-green-500 focus:border-green-500'></select>
                                <span class='text-sm'>${options.labels.perPage}</span>
                            </label>
                        </div>`
                            : ''
                    }
                    ${
                        options.searchable
                            ? `<div class='${
                                  options.classes.search
                              } w-full md:max-w-full'>
                            <input class='${
                                options.classes.input
                            } md:w-full focus:ring-green-500 focus:border-green-500' placeholder='${
                                  options.labels.placeholder
                              }' type='search' title='${
                                  options.labels.searchTitle
                              }'${dom.id ? ` aria-controls="${dom.id}"` : ''}>
                        </div>`
                            : ''
                    }
                </div>

                <div class='${
                    options.classes.container
                } custom-scrollbar text-center'${
            options.scrollY.length
                ? `style='height: ${options.scrollY}; overflow-Y: auto;'`
                : ''
        }>
                </div>

                <div class='${
                    options.classes.bottom
                } flex flex-col md:flex-row items-stretch md:items-center gap-2'>
                    ${
                        options.paging
                            ? `<div class='${options.classes.info} text-center md:text-left'></div>`
                            : ''
                    }
                    <nav class='${
                        options.classes.pagination
                    } flex justify-center md:justify-end'>
                        <ul class='${
                            options.classes.paginationList
                        } flex-wrap justify-center gap-1'></ul>
                    </nav>
                </div>
            `
    }
}
