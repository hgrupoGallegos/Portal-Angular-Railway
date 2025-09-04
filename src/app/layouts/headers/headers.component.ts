// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * @description Componente que implementa el encabezado principal de la aplicación.
 * Gestiona la navegación, el menú de usuario y la adaptabilidad responsive.
 */
import { HelperService } from '@shared/services/helper.service'
import { HeaderSection } from '@interfaces/common.interface'
import { AuthService } from '@modules/auth/auth.service'
import { HeadersService } from './headers.service'
import { Component, inject } from '@angular/core'
import { CommonModule } from '@angular/common'

@Component({
    selector: 'app-header',
    imports: [CommonModule],
    templateUrl: './headers.component.html',
    styleUrl: './headers.component.css',
})
export class HeadersComponent {
    /** @description Servicio de autenticación para gestionar el cierre de sesión */
    private authService: AuthService = inject(AuthService)

    /** @description Servicio que provee las secciones de navegación */
    private headersService: HeadersService = inject(HeadersService)

    /** @description Servicio de utilidades para obtener recursos y mostrar notificaciones */
    private helperService: HelperService = inject(HelperService)

    /** @description Array de secciones que se mostrarán en la navegación */
    public sections: HeaderSection[] = this.headersService.getSections()

    /** @description Control de visibilidad del menú móvil */
    public isMenuOpen: boolean = false

    /** @description Control de visibilidad del menú de usuario */
    public isUserMenuOpen: boolean = false

    /** @description Recursos visuales (logo y colores) según el dominio actual */
    public assets = this.helperService.getLogoAndColorByCurrentDomain()

    /** @description Nombre de usuario almacenado en localStorage */
    public username: string = localStorage.getItem('providerUserName') ?? '-'

    /** @description Nombre completo del usuario almacenado en localStorage */
    public name: string = localStorage.getItem('providerName') ?? '-'

    /**
     * @description Alterna la visibilidad del menú móvil
     */
    public toggleMenu(): void {
        this.isMenuOpen = !this.isMenuOpen
    }

    /**
     * @description Ejecuta el proceso de cierre de sesión y muestra una notificación de éxito
     */
    public logout(): void {
        this.authService.logoutSession().subscribe({
            complete: () => {
                this.helperService.toastAlert({
                    title: 'Se ha cerrado la sesión correctamente',
                    icon: 'success',
                    timer: 2000,
                    position: 'top',
                })
            },
        })
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
