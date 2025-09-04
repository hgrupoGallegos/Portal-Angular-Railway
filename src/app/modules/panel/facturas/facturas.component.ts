// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    Invoice,
    InvoiceStatus,
    SUCCESS_STATUSES,
    REJECT_STATUSES,
} from '@interfaces/facturas.interface'
import {
    FormBuilder,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
} from '@angular/forms'
import { CustomDatatableService } from '@shared/services/custom-datatable.service'
import { Component, inject, OnInit, ViewEncapsulation } from '@angular/core'
import { DatatableService } from '@shared/services/datatable.service'
import { StatementDates } from '@interfaces/estado-cuenta.interface'
import { HelperService } from '@shared/services/helper.service'
import { FacturasService } from './facturas.service'
import { PanelComponent } from '../panel.component'
import { isAfter, isBefore } from '@formkit/tempo'
import { CommonModule } from '@angular/common'

@Component({
    selector: 'app-facturas',
    imports: [CommonModule, ReactiveFormsModule, FormsModule, PanelComponent],
    templateUrl: './facturas.component.html',
    styleUrl: './facturas.component.css',
    encapsulation: ViewEncapsulation.None,
})
export class FacturasComponent implements OnInit {
    /**
     * Servicios inyectados mediante inject()
     * @private
     */
    private customDatatableService = inject(CustomDatatableService<Invoice>)
    private facturasService: FacturasService = inject(FacturasService)
    public helperService: HelperService = inject(HelperService)
    private dataTableService = inject(DatatableService)
    private fb: FormBuilder = inject(FormBuilder)

    /**
     * Título del componente
     * @public
     */
    public title = 'Consulta de facturas'

    /**
     * Activador de carga para mostrar un loader mientras se obtienen los datos
     * @private
     */
    public isActiveLoader: boolean = false

    /** Número de registros por página */
    public pageSize = 5

    /** Indicador de carga de datos */
    public isLoading = false

    /** Número de página actual */
    public currentPage = 0

    /** Columna actualmente seleccionada para ordenamiento */
    public sortColumn: keyof Invoice | null = null

    /** Término actual de búsqueda */
    public searchTerm: string = ''

    /** Dirección del ordenamiento actual (ascendente/descendente) */
    public sortDirection: 'asc' | 'desc' | null = null

    /** Formulario de fechas */
    public invoiceForm: FormGroup = this.createInvoiceForm()

    /** Variable para guardar los datos de facturas */
    public allInvoices: Invoice[] = this.facturasService.getInvoices() // TODO: Cambiar por un array vacio

    /** Variable para guardar los datos filtrados de facturas */
    public filteredInvoices: Invoice[] = [...this.allInvoices] // TODO: Cambiar por un array vacio

    /** Variable para guardar los estados de las facturas */
    public invoiceStatus: InvoiceStatus[] =
        this.facturasService.getStatusOptions()

    /** Variable para guardar los headers de la tabla */
    public invoiceHeaders: string[] =
        this.facturasService.getColumnsInvoiceDataTable()

    /** Columnas excluidas para el ordenamiento de la tabla */
    private excludeColumnsForSort = ['Acciones']

    /**
     * Encabezados de la tabla normalizados
     * @public
     * @readonly
     */
    public headerNormalized: readonly string[] = this.invoiceHeaders.map(
        (header) =>
            header.includes('No. de factura')
                ? 'numero'
                : this.helperService.normalizeText({ text: header }),
    )

    /**
     * Devuelve el formulario de fechas
     * @returns {StatementDates}
     * @public
     */
    public get fechas(): StatementDates {
        const { fechas } = this.invoiceForm.value

        return fechas as StatementDates
    }

    /**
     * Devuelve el objeto plano de los valores del formulario
     * @public
     * @returns {Object}
     */
    public get formFlatObject(): {
        fechaInicio: string
        fechaFin: string
        estatus: string
        numeroFactura: string
    } {
        const { fechas: _, ...otherParams } = this.invoiceForm.value

        return {
            ...this.fechas,
            ...otherParams,
        }
    }

    /**
     * Indica si hay datos de facturas
     * @returns {boolean}
     * @public
     */
    public get existInvoicesData(): boolean {
        return this.allInvoices.length > 0
    }

    /**
     * Indica si hay valores vacíos en el formulario
     * @returns {boolean}
     * @public
     */
    public get hasEmptyValues(): boolean {
        return Object.values(this.formFlatObject).every((value) => value === '')
    }

    /**
     * Devuelve el texto del botón de búsqueda
     * @returns {string}
     * @public
     */
    public get textButton(): string {
        return this.showDateErrors ? 'Fechas no válidas' : 'Buscar'
    }

    /**
     * Devuelve un objeto con errores de fecha
     * @returns {Object}
     * @public
     */
    public get dateErrors(): {
        isInvalidDates: boolean
        invalidRange: boolean
        futureDate: boolean
    } {
        const { fechaInicio, fechaFin } = this.fechas

        const bothFilled = fechaInicio && fechaFin

        const endDateEmpty: boolean = fechaFin === ''

        const startDateEmpty: boolean = fechaInicio === ''

        return {
            isInvalidDates:
                (!endDateEmpty && startDateEmpty) ||
                (endDateEmpty && !startDateEmpty),
            invalidRange: bothFilled ? isBefore(fechaFin, fechaInicio) : false,
            futureDate: bothFilled ? isAfter(fechaFin, new Date()) : false,
        }
    }

    public get showDateErrors(): boolean {
        return (
            this.dateErrors.invalidRange ||
            this.dateErrors.futureDate ||
            this.dateErrors.isInvalidDates
        )
    }

    /**
     * Obtiene el total de páginas
     * @returns {number}
     */
    public get totalPages(): number {
        return this.customDatatableService.getTotalPages({
            dataLength: this.filteredInvoices.length,
            pageSize: this.pageSize,
        })
    }

    /**
     * Obtiene la información de los registros
     * @returns {string}
     */
    public get recordsInfo(): string {
        if (this.filteredInvoices.length === 0) {
            return 'No hay registros para mostrar'
        }

        const { start, end, total } = this.customDatatableService.getPageData({
            currentPage: this.currentPage,
            pageSize: this.pageSize,
            dataLength: this.filteredInvoices.length,
        })

        return `Mostrando ${start} - ${end} de ${total} registros`
    }

    /**
     * Obtiene los movimientos paginados
     * @returns {Invoice[]}
     */
    public get paginatedInvoices(): Invoice[] {
        return this.customDatatableService.paginateData({
            data: this.filteredInvoices,
            currentPage: this.currentPage,
            pageSize: this.pageSize,
        })
    }

    /**
     * Define el formulario de fechas
     * @private
     * @returns {FormGroup}
     */
    private createInvoiceForm(): FormGroup {
        return this.fb.group({
            fechas: this.fb.group({
                fechaInicio: [''],
                fechaFin: [''],
            }),
            estatus: [''],
            numeroFactura: [''],
        })
    }

    private showInitialMessage(): void {
        this.helperService.toastAlert({
            title: 'Para consultar sus facturas, puede filtrar por rango de fechas, estatus o número de factura',
            icon: 'info',
            timer: 2500,
            timerProgressBar: true,
        })
    }

    /**
     * Inicializador del componente
     * @public
     */
    public ngOnInit(): void {
        this.allInvoices = this.facturasService.getInvoices()
        this.filteredInvoices = [...this.allInvoices]

        this.showInitialMessage()
    }

    /**
     * Verifica si una columna es ordenable
     * @param {string} column Nombre de la columna
     * @returns {boolean}
     * @public
     */
    public isSortable(column: string): boolean {
        return this.customDatatableService.isSortableColumn({
            exludeColumns: this.excludeColumnsForSort,
            column,
        })
    }

    /**
     * Maneja el evento para cambiar la página de la tabla
     * @public
     */
    public changePage(newPage: number): void {
        this.currentPage = newPage
    }

    /**
     * Maneja el evento de ordenamiento de la tabla
     * @param {string} column Nombre de la columna
     * @public
     */
    public sortDataEvent(column: string): void {
        if (!this.isSortable(column) || this.filteredInvoices.length === 0)
            return

        const columnNormalized = column.includes('No. de factura')
            ? 'numero'
            : this.helperService.normalizeText({ text: column })

        const { data, sortColumn, sortDirection } =
            this.customDatatableService.sortData({
                column: columnNormalized as keyof Invoice,
                data: this.allInvoices,
                sortColumn: this.sortColumn,
                sortDirection: this.sortDirection,
            })

        this.filteredInvoices = data

        this.sortColumn = sortColumn
        this.sortDirection = sortDirection
    }

    /**
     * Verifica si una factura está cancelada
     * @param {Invoice} invoice Factura a verificar
     * @returns {boolean}
     * @public
     */
    public isCancelledInvoice(invoice: Invoice): boolean {
        return REJECT_STATUSES.includes(invoice.estatus as any)
    }

    /**
     * Verifica si una factura no es cancelada
     * @param {Invoice} invoice Factura a verificar
     * @returns {boolean}
     * @public
     */
    public isSuccessInvoice(invoice: Invoice): boolean {
        return SUCCESS_STATUSES.includes(invoice.estatus as any)
    }

    /**
     * Verifica si una factura es valida
     * @returns {void}
     * @public
     */
    public async cancelInvoiceValidation(file: File): Promise<void> {
        if (!file || !file.name.toLowerCase().includes('.xml')) {
            return this.helperService.swal.showValidationMessage(
                'Debes seleccionar un archivo XML',
            )
        }
    }

    /**
     * Maneja el evento de cancelación de una factura
     * @param {Invoice} invoice Factura a cancelar
     * @public
     */
    public toCancel(invoice: Invoice): void {
        let cancelValue: InvoiceStatus = 'En proceso de cancelación'

        invoice.estatus = cancelValue
    }

    /**
     * Maneja el evento de cancelación de una factura
     * @param {Invoice} invoice Factura a cancelar
     * @public
     */
    public cancelInvoice(invoice: Invoice): void {
        const config = this.helperService.getConfigModal({
            icon: 'warning',
            title: '¿Deseas cancelar esta factura?',
            text: 'Recuerda que no podras revertir esta accion y deberas de seleccionar un archivo XML',
            confirmButtonText: 'Si, cancelar',
            showConfirmButton: true,
            cancelButtonText: 'Cancelar',
            showCancelButton: true,
            width: '50%',
            input: 'file',
            inputPlaceholder: 'Selecciona un archivo XML',
            inputAttributes: {
                accept: 'application/xml, text/xml, .xml',
                'aria-label': 'Selecciona un archivo XML',
            },
            preConfirm: async (data) =>
                await this.cancelInvoiceValidation(data),
        })

        this.helperService.toastAlert(config, (result) => {
            if (result.isConfirmed) this.toCancel(invoice)
        })
    }

    /**
     * Maneja el evento de búsqueda de facturas
     * @public
     */
    public findInvoice(): void {
        // this.isLoading = true

        const { isInvalidDates, invalidRange, futureDate } = this.dateErrors

        if (isInvalidDates) {
            this.isLoading = false

            return void this.helperService.toastAlert({
                title: 'Debes seleccionar ambas fechas',
                icon: 'error',
                timer: 2000,
            })
        }

        if (invalidRange) {
            this.isLoading = false

            return void this.helperService.toastAlert({
                title: 'El rango de fechas no es válido',
                icon: 'error',
                timer: 2000,
            })
        }

        if (futureDate) {
            this.isLoading = false

            return void this.helperService.toastAlert({
                title: 'Debe seleccionar una fecha anterior al día de hoy',
                icon: 'error',
                timer: 2000,
            })
        }

        const { fechaInicio, fechaFin, estatus, numeroFactura } =
            this.helperService.cleanObject({
                obj: this.formFlatObject,
                cleanEmpty: true,
            })

        // this.isLoading = false

        // this.isActiveLoader = true

        // TODO: Realizar la petición a la API para obtener las facturas

        if (estatus) {
            this.filteredInvoices = estatus.toLowerCase().includes('todas')
                ? [...this.allInvoices]
                : this.filteredInvoices.filter(
                      (invoice) => invoice.estatus === estatus,
                  )
        }

        if (numeroFactura) {
            this.filteredInvoices = this.filteredInvoices.filter(
                (invoice) => invoice.numero === numeroFactura,
            )
        }

        if (fechaInicio && fechaFin) {
            this.filteredInvoices = this.dataTableService.filterDataByRangeDate(
                {
                    fechaFin,
                    fechaInicio,
                    data: this.filteredInvoices,
                },
            )
        }
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
