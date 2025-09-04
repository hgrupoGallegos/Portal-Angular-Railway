// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { LoaderComponent } from '@shared/components/loader/loader.component'
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser'
import { Component, inject, ViewEncapsulation } from '@angular/core'
import { HelperService } from '@shared/services/helper.service'
import { Help } from '@interfaces/common.interface'
import { PanelComponent } from '../panel.component'
import { ChangeDetectorRef } from '@angular/core'
import { CommonModule } from '@angular/common'
import { HelpService } from './help.service'

/**
 * Componente de Ayuda
 * @class HelpComponent
 * @description Gestiona la visualización y acceso a los manuales de ayuda del sistema.
 * Permite a los usuarios acceder a diferentes documentos de ayuda y manuales de usuario.
 */
@Component({
    selector: 'app-help',
    imports: [CommonModule, PanelComponent, LoaderComponent],
    templateUrl: './help.component.html',
    styleUrl: './help.component.css',
    encapsulation: ViewEncapsulation.None,
})
export class HelpComponent {
    /**
     * Servicio para gestionar las operaciones relacionadas con los manuales de ayuda
     * @private
     */
    private helpService: HelpService = inject(HelpService)

    /**
     * Servicio de utilidades para mostrar mensajes y alertas
     * @private
     */
    private helperService: HelperService = inject(HelperService)

    /**
     * Servicio para sanitizar URLs para prevenir ataques XSS
     * @private
     */
    private sanitizer: DomSanitizer = inject(DomSanitizer)

    /**
     * Servicio para detectar cambios en el componente
     * @private
     */
    private cdr: ChangeDetectorRef = inject(ChangeDetectorRef)

    /**
     * Título de la sección de ayuda
     * @public
     */
    public title = 'Manuales de ayuda'

    /**
     * Lista de manuales disponibles
     * @public
     * @type {Help[]}
     */
    public manuals: Help[] = this.helpService.getManuals()

    /**
     * Indicador de estado de carga
     * @public
     * @type {boolean}
     */
    public isLoading: boolean = false

    /**
     * Indicador de estado de carga del PDF
     * @public
     * @type {boolean}
     */
    public isPdfLoading: boolean = false

    /**
     * Indicador de error en la carga del PDF
     * @public
     * @type {boolean}
     */
    public pdfLoadError: boolean = false

    /**
     * Controla la visibilidad del visor de PDF
     * @public
     * @type {boolean}
     */
    public showPreview: boolean = false

    /**
     * Ruta del archivo PDF actualmente seleccionado
     * @public
     * @type {string}
     */
    public currentPdfPath: string = ''

    /**
     * URL sanitizada del PDF para uso seguro en el elemento embed
     * @public
     * @type {SafeResourceUrl}
     */
    public safeUrl: SafeResourceUrl | null = null

    /**
     * Abre un manual específico en una nueva pestaña
     * @public
     * @param {Help} manual - Manual que se desea abrir
     * @description Verifica la existencia del manual antes de abrirlo y muestra
     * mensajes de error apropiados si hay problemas
     */
    public openManual(manual: Help): void {
        this.isLoading = true

        setTimeout(() => {
            this.isLoading = false

            this.helpService.checkManual(manual).subscribe({
                next: (exist) => {
                    if (!exist) {
                        this.isLoading = false

                        this.cdr.detectChanges()

                        return void this.helperService.toastAlert({
                            icon: 'error',
                            title: 'No se pudo abrir el manual, archivo no encontrado',
                        })
                    }

                    this.isPdfLoading = true

                    this.pdfLoadError = false

                    this.currentPdfPath = manual.path

                    this.safeUrl =
                        this.sanitizer.bypassSecurityTrustResourceUrl(
                            manual.path,
                        )

                    this.showPreview = true

                    this.cdr.detectChanges()
                },
                error: (err) => {
                    console.error(err)

                    this.cdr.detectChanges()

                    this.helperService.toastAlert({
                        icon: 'error',
                        title: 'Algo salió mal, intente de nuevo más tarde',
                    })
                },
            })
        }, 1500)
    }

    /**
     * Cierra el visor de PDF
     * @public
     */
    public closePreview(): void {
        this.showPreview = false
        this.currentPdfPath = ''
        this.safeUrl = null
        this.isPdfLoading = false
        this.pdfLoadError = false
    }

    /**
     * Manejador de evento cuando el PDF se ha cargado correctamente
     * @public
     */
    public onPdfLoaded(): void {
        this.isPdfLoading = false
        this.pdfLoadError = false
    }

    /**
     * Manejador de evento cuando hay un error al cargar el PDF
     * @public
     */
    public onPdfError(): void {
        this.isPdfLoading = false
        this.pdfLoadError = true
        this.helperService.toastAlert({
            icon: 'error',
            title: 'No se pudo cargar el documento PDF',
        })
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
