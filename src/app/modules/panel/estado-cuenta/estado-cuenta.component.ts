// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    StatementMovement,
    StatementDates,
    StatementSummary,
} from '@interfaces/estado-cuenta.interface'
import {
    FormBuilder,
    FormGroup,
    FormsModule,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms'
import { CustomDatatableService } from '@shared/services/custom-datatable.service'
import { Component, OnInit, ViewEncapsulation, inject } from '@angular/core'
import { LoaderComponent } from '@shared/components/loader/loader.component'
import { HelperService } from '@shared/services/helper.service'
import { EstadoCuentaService } from './estado-cuenta.service'
import { AuthService } from '@modules/auth/auth.service'
import { PanelComponent } from '../panel.component'
import { isAfter, isBefore } from '@formkit/tempo'
import { CommonModule } from '@angular/common'

/**
 * Componente para la gestión y visualización del estado de cuenta
 * Inyceta CustomDatatableService para funcionalidad de tabla de datos
 * @class EstadoCuentaComponent
 * @implements {OnInit}
 */
@Component({
    selector: 'app-estado-cuenta',
    standalone: true,
    imports: [
        CommonModule,
        ReactiveFormsModule,
        FormsModule,
        PanelComponent,
        LoaderComponent,
    ],
    templateUrl: './estado-cuenta.component.html',
    styleUrl: './estado-cuenta.component.css',
    encapsulation: ViewEncapsulation.None,
})
export class EstadoCuentaComponent implements OnInit {
    /**
     * Servicios inyectados mediante inject()
     * @private
     */
    private estadoCuentaService = inject(EstadoCuentaService)
    public helperService: HelperService = inject(HelperService)
    private authService = inject(AuthService)
    private fb = inject(FormBuilder)
    private customDatatableService = inject(
        CustomDatatableService<StatementMovement>,
    )

    /** Número de registros por página */
    public pageSize = 6

    /** Número de página actual */
    public currentPage = 0

    /** Columna actualmente seleccionada para ordenamiento */
    public sortColumn: keyof StatementMovement | null = null

    /** Término actual de búsqueda */
    public searchTerm: string = ''

    /** Dirección del ordenamiento actual (ascendente/descendente) */
    public sortDirection: 'asc' | 'desc' | null = null

    /**
     * Título del componente
     * @public
     */
    public title = 'Consulta de estado de cuenta'

    /**
     * Formulario reactivo para el estado de cuenta
     * @public
     */
    public statementForm: FormGroup = this.createStatementForm()

    /**
     * Encabezados de las tablas de resumen y movimientos
     * @public
     * @readonly
     */
    public summaryDataTableHeaders: readonly string[] =
        this.estadoCuentaService.getSummaryDataTableHeaders()
    public movementsDataTableHeaders: readonly string[] =
        this.estadoCuentaService.getMovementsDataTableHeaders()

    /**
     * Encabezados de las tablas de resumen y movimientos normalizados
     * @public
     * @readonly
     */
    public headerNormalized: readonly string[] =
        this.movementsDataTableHeaders.map((header) =>
            this.helperService.normalizeText({ text: header }),
        )

    /**
     * Datos del resumen y movimientos
     * @public
     */
    public summaryData: StatementSummary = {} as StatementSummary
    public movementsData: StatementMovement[] = []
    public filteredMovementsData: StatementMovement[] = []

    /**
     * Estados de carga
     * @public
     */
    public isActiveLoader = false
    public isLoading = false

    public isSortable = false

    /**
     * Obtiene las fechas del formulario
     * @returns {StatementDates} Fechas de inicio y fin
     */
    public get fechas(): StatementDates {
        return this.statementForm.value as StatementDates
    }

    /**
     * Verifica si existen datos de resumen
     * @returns {boolean}
     */
    public get existSummaryData(): boolean {
        return Object.keys(this.summaryData).length > 0
    }

    /**
     * Verifica si existen datos de movimientos
     * @returns {boolean}
     */
    public get existMovementsData(): boolean {
        return this.movementsData.length > 0
    }

    /**
     * Verifica si las fechas han sido tocadas
     * @returns {boolean}
     */
    public get datesTouched(): boolean {
        return (
            this.statementForm.get('fechaFin')?.invalid === true &&
            this.statementForm.get('fechaInicio')?.touched === true
        )
    }

    /**
     * Verifica si el rango de fechas es válido
     * @returns {boolean}
     */
    public get isDatesInvalid(): boolean {
        const { fechaFin, fechaInicio } = this.fechas

        return isBefore(fechaFin, fechaInicio)
    }

    /**
     * Verifica si las fechas son posteriores a la fecha actual
     * @returns {boolean}
     */
    public get isDatesAfterToday(): boolean {
        const { fechaFin } = this.fechas

        return isAfter(fechaFin, new Date())
    }

    /**
     * Obtiene el texto del botón según el estado del formulario
     * @returns {string}
     */
    public get textButton(): string {
        if (this.isDatesInvalid || this.isDatesAfterToday) {
            return 'Fechas no válidas'
        }

        return this.statementForm.invalid
            ? 'Las fechas son requeridas'
            : 'Buscar'
    }

    /**
     * Obtiene el total de páginas
     * @returns {number}
     */
    public get totalPages(): number {
        return this.customDatatableService.getTotalPages({
            dataLength: this.filteredMovementsData.length,
            pageSize: this.pageSize,
        })
    }

    /**
     * Obtiene la información de registros mostrados
     * @returns {string}
     */
    public get recordsInfo(): string {
        if (this.filteredMovementsData.length === 0) {
            return 'No hay registros para mostrar'
        }

        const { start, end, total } = this.customDatatableService.getPageData({
            currentPage: this.currentPage,
            pageSize: this.pageSize,
            dataLength: this.filteredMovementsData.length,
        })

        return `Mostrando ${start} - ${end} de ${total} registros`
    }

    /**
     * Obtiene los movimientos paginados
     * @returns {StatementMovement[]}
     */
    public get paginatedMovements(): StatementMovement[] {
        return this.customDatatableService.paginateData({
            data: this.filteredMovementsData,
            currentPage: this.currentPage,
            pageSize: this.pageSize,
        })
    }

    /**
     * Crea el formulario de estado de cuenta con validaciones
     * @private
     * @returns {FormGroup}
     */
    private createStatementForm(): FormGroup {
        return this.fb.group({
            fechaInicio: ['', [Validators.required]],
            fechaFin: ['', [Validators.required]],
        })
    }

    /**
     * Muestra mensaje inicial si no hay datos
     * @private
     * @returns {void}
     */
    private showInitialMessage(): void {
        if (this.movementsData.length === 0) {
            this.helperService.toastAlert({
                title: 'Para consultar su estado de cuenta, seleccione un rango de fechas',
                icon: 'info',
                timer: 2500,
                timerProgressBar: true,
            })
        }
    }

    /**
     * Inicializa el componente y muestra mensaje inicial
     * @public
     */
    public ngOnInit(): void {
        this.showInitialMessage()
    }

    /**
     * Maneja el cambio de página en la tabla
     * @param {number} newPage - Número de página a mostrar
     * @public
     */
    public changePage(newPage: number): void {
        this.currentPage = newPage
    }

    /**
     * Maneja el evento de búsqueda en la tabla
     * @param {Event} event - Evento del input de búsqueda
     * @public
     */
    public searchInputEvent(event: Event): void {
        this.filteredMovementsData = this.customDatatableService.filterData({
            target: event.target as HTMLInputElement,
            data: this.movementsData,
            columnsToFilter: ['tipo', 'numero'],
        })

        this.changePage(0)
    }

    /**
     * Maneja el evento de ordenamiento de columnas
     * @param {string} column - Columna a ordenar
     * @public
     */
    public sortDataEvent(column: string): void {
        if (this.filteredMovementsData.length === 0) return

        const columnNormalized = this.helperService.normalizeText({
            text: column,
        })

        const { data, sortDirection, sortColumn } =
            this.customDatatableService.sortData({
                column: columnNormalized as keyof StatementMovement,
                data: this.movementsData,
                sortColumn: this.sortColumn,
                sortDirection: this.sortDirection,
            })

        this.filteredMovementsData = data

        this.sortColumn = sortColumn
        this.sortDirection = sortDirection
    }

    /**
     * Busca los movimientos por rango de fechas
     * @public
     */
    public findByDates(): void {
        this.isLoading = true

        if (this.isDatesInvalid) {
            this.isLoading = false
            return void this.helperService.toastAlert({
                title: 'Rango de fechas no válido, intente de nuevo',
                icon: 'error',
                timer: 2000,
            })
        }

        if (this.isDatesAfterToday) {
            this.isLoading = false
            return void this.helperService.toastAlert({
                title: 'Favor de seleccionar una fecha anterior al día de hoy',
                icon: 'error',
                timer: 2000,
            })
        }

        setTimeout(() => {
            this.isLoading = false
            this.isActiveLoader = true

            const { fechaInicio, fechaFin } = this.fechas

            const formData = new FormData()

            formData.append('pag', '1')
            formData.append('fecha1', fechaInicio)
            formData.append('fecha2', fechaFin)

            this.estadoCuentaService.estadoCuentaRequest(formData).subscribe({
                next: (response) => {
                    const {
                        token,
                        data: { Table: data },
                        saldoInixPag,
                        saldoinicial,
                        totalCargos,
                        totalAbonos,
                        saldoFinal,
                    } = response

                    if (token.toLowerCase().includes('invalid')) {
                        return void this.authService.logoutSession().subscribe({
                            complete: () =>
                                this.helperService.toastAlert({
                                    title: 'Sesion Expirada',
                                    icon: 'warning',
                                    timer: 2000,
                                    position: 'top',
                                }),
                        })
                    }

                    this.summaryData = {
                        saldoInicial: saldoinicial,
                        totalCargos,
                        totalAbonos,
                        saldoFinal,
                    }

                    this.movementsData =
                        this.estadoCuentaService.formatMovements({
                            movements: data,
                            saldo: saldoInixPag,
                        })

                    this.filteredMovementsData = [...this.movementsData]
                },
                error: (err) => {
                    console.error('Error fetching data:', err)

                    this.helperService.toastAlert({
                        title: 'Error al obtener los datos',
                        icon: 'error',
                        timer: 2000,
                    })
                },
                complete: () => {
                    this.isLoading = false
                    this.isActiveLoader = false

                    const { data } = this.customDatatableService.sortData({
                        column: 'fecha',
                        data: this.movementsData,
                    })

                    this.movementsData = [...data]
                    this.filteredMovementsData = [...this.movementsData]
                },
            })
        }, 1000)
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
