// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { Component, EventEmitter, inject, Input, Output } from '@angular/core'
import { ReactiveFormsModule, FormsModule } from '@angular/forms'
import { HelperService } from '@shared/services/helper.service'
import { CommonModule } from '@angular/common'

/**
 * Componente de autenticación que proporciona una interfaz reutilizable para las pantallas
 * de inicio de sesión y registro. Se encarga de mostrar el logotipo y los colores según
 * el dominio actual.
 */
@Component({
    selector: 'app-auth',
    imports: [ReactiveFormsModule, CommonModule, FormsModule],
    templateUrl: './auth.component.html',
    styleUrl: './auth.component.css',
})
export class AuthComponent {
    /**
     * Texto que se mostrará en el enlace del pie de página
     * @default ''
     */
    @Input() footerLinkText: string = ''

    /**
     * Título que se mostrará en la sección principal del componente
     * @default ''
     */
    @Input() titleSection: string = ''

    /**
     * Determina si se debe mostrar el enlace del pie de página
     * @default true
     */
    @Input() showFooterLink: boolean = true

    /**
     * Evento que se emite cuando se hace clic en el enlace del pie de página
     */
    @Output() footerLinkClick = new EventEmitter<void>()

    /**
     * Servicio de utilidades inyectado para obtener configuraciones basadas en el dominio
     */
    private helperService: HelperService = inject(HelperService)

    /**
     * Propiedades del logotipo y colores específicos del dominio actual
     */
    public assets = this.helperService.getLogoAndColorByCurrentDomain()

    /**
     * Método que emite el evento footerLinkClick cuando se activa la navegación
     */
    public navigateTo() {
        this.footerLinkClick.emit()
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
