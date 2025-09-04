// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { HeadersComponent } from '@layouts/headers/headers.component'
import { ReactiveFormsModule } from '@angular/forms'
import { Component, Input } from '@angular/core'
import { CommonModule } from '@angular/common'

/**
 * Componente Panel
 * @class PanelComponent
 * @description Componente contenedor que proporciona una estructura base para secciones del panel
 * con un título personalizable. Integra el componente de encabezados y soporte para formularios reactivos.
 */
@Component({
    selector: 'app-panel',
    imports: [HeadersComponent, ReactiveFormsModule, CommonModule],
    templateUrl: './panel.component.html',
    styleUrl: './panel.component.css',
})
export class PanelComponent {
    /**
     * Título de la sección del panel
     * @input
     * @description Permite establecer el título que se mostrará en la sección del panel
     * @default ''
     */
    @Input() titleSection: string = ''
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
