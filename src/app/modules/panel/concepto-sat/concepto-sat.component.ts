// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import {
    FormBuilder,
    FormGroup,
    ReactiveFormsModule,
    Validators,
} from '@angular/forms'
import {
    AfterViewInit,
    Component,
    ElementRef,
    inject,
    OnDestroy,
    OnInit,
    ViewChild,
    ViewEncapsulation,
} from '@angular/core'
import { LoaderComponent } from '@shared/components/loader/loader.component'
import { ConceptoSatService } from '../concepto-sat/concepto-sat.service'
import { SatConcept, SatDetails } from '@interfaces/concepto.interface'
import { DatatableService } from '@shared/services/datatable.service'
import { HelperService } from '@shared/services/helper.service'
import { AuthService } from '@modules/auth/auth.service'
import { PanelComponent } from '../panel.component'
import { CommonModule } from '@angular/common'
import { DataTable } from 'simple-datatables'

/**
 * Componente para gestionar y mostrar conceptos SAT
 * @class ConceptoSatComponent
 * @implements {AfterViewInit}
 * @implements {OnDestroy}
 * @implements {OnInit}
 */
@Component({
    selector: 'app-concepto-sat',
    imports: [
        CommonModule,
        ReactiveFormsModule,
        PanelComponent,
        LoaderComponent,
    ],
    templateUrl: './concepto-sat.component.html',
    styleUrl: './concepto-sat.component.css',
    encapsulation: ViewEncapsulation.None,
})
export class ConceptoSatComponent implements AfterViewInit, OnDestroy, OnInit {
    /**
     * Servicios inyectados mediante inject()
     * @private
     */
    private conceptoSatService: ConceptoSatService = inject(ConceptoSatService)
    private dataTableService: DatatableService = inject(DatatableService)
    private helperService: HelperService = inject(HelperService)
    private authService: AuthService = inject(AuthService)
    private fb: FormBuilder = inject(FormBuilder)

    /**
     * Título del componente
     * @public
     */
    public title: string = 'Conceptos SAT'

    /**
     * Formulario para detalles de conceptos SAT
     * @public
     */
    public satConceptDetailForm: FormGroup = this.createSatConceptForm()

    /**
     * Detalles del concepto SAT
     * @public
     */
    public details: SatDetails = {} as SatDetails

    /**
     * Encabezados de la tabla
     * @public
     */
    public tableHeaders: string[] = this.conceptoSatService.getTableHeaders()

    /**
     * Lista de conceptos SAT
     * @public
     */
    public satConcepts: SatConcept[] = []

    /**
     * Referencia a la tabla de conceptos SAT en el DOM
     * @public
     */
    @ViewChild('satConceptTable') satConceptTable!: ElementRef<HTMLTableElement>

    /**
     * Instancia de DataTable
     * @private
     */
    private dt!: DataTable

    /**
     * Indica si se está cargando información
     * @public
     */
    public isActiveLoader: boolean = false

    /**
     * Inicializa el componente, carga los conceptos y configura las suscripciones
     * @public
     */
    public ngOnInit(): void {
        this.loadConcepts()

        this.conceptoSatService.satConcepts$.subscribe((satConcepts) => {
            this.satConcepts = satConcepts

            if (this.satConcepts.length > 0 && this.satConceptTable) {
                setTimeout(() => {
                    this.initializeDataTable()
                    this.isSortable()
                }, 150)
            }
        })
    }

    /**
     * Inicializa la tabla de datos después de que la vista se ha cargado
     * @public
     */
    public ngAfterViewInit(): void {
        if (this.satConcepts.length > 0) {
            this.initializeDataTable()
        }
    }

    /**
     * Limpia recursos al destruir el componente
     * @public
     */
    public ngOnDestroy(): void {
        this.destroyDataTable()
    }

    /**
     * Destruye la instancia de DataTable
     * @public
     */
    public destroyDataTable(): void {
        if (this.dt) this.dt.destroy()
    }

    /**
     * Inicializa la tabla de datos con la configuración especificada
     * @public
     */
    public initializeDataTable(): void {
        if (!this.satConceptTable) return

        this.destroyDataTable()

        this.dt = this.dataTableService.createDataTable({
            htmlElementTable: this.satConceptTable.nativeElement,
            searchable: true,
            perPage: 5,
            perPageSelect: false,
            sortable: this.isSortable(),
            paging: true,
        })
    }

    /**
     * Determina si una columna es ordenable
     * @param {string} [header] - Encabezado de la columna
     * @returns {boolean} - true si la columna es ordenable
     * @public
     */
    public isSortable(header?: string): boolean {
        return this.dataTableService.isSortable({
            header,
            toExclude: ['Retención', 'Activo'],
            data: this.satConcepts,
        })
    }

    /**
     * Crea el formulario de conceptos SAT con sus validaciones
     * @returns {FormGroup} Formulario de conceptos SAT
     * @private
     */
    private createSatConceptForm(): FormGroup {
        return this.fb.group({
            clave: ['', [Validators.required]],
            estado: ['', [Validators.required]],
            nombre: ['', [Validators.required]],
            fechaAlta: ['', [Validators.required]],
            aplicaCatalogo: [
                { value: false, disabled: true },
                [Validators.required],
            ],
        })
    }

    /**
     * Carga los conceptos SAT desde el servidor
     * Maneja la expiración de sesión y actualiza el formulario con los datos recibidos
     * @public
     */
    public loadConcepts() {
        this.isActiveLoader = true

        this.conceptoSatService.satConceptsRequest().subscribe({
            next: (response) => {
                const { token, details } = response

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

                const {
                    Table: [info],
                } = details

                const { applyCatalog, ...infoDetails } =
                    this.conceptoSatService.formatSatConceptDetails(info)

                this.details = infoDetails
                this.satConceptDetailForm.patchValue({
                    ...this.details,
                    aplicaCatalogo: applyCatalog,
                })
            },
            complete: () => (this.isActiveLoader = false),
        })
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
