// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * @fileoverview Archivo del componente principal de la aplicación Portal de Proveedores.
 * Este componente controla el flujo principal de la aplicación, incluyendo el manejo
 * de inactividad para cerrar sesiones y la inicialización de dependencias.
 */
import {
    Component,
    effect,
    HostListener,
    inject,
    Injector,
    OnInit,
    signal,
    untracked,
} from '@angular/core'
import { HelperService } from '@shared/services/helper.service'
import { AuthService } from '@modules/auth/auth.service'
import { Router, RouterOutlet } from '@angular/router'
import { initFlowbite } from 'flowbite'

/**
 * @description Componente principal de la aplicación que sirve como punto de entrada
 * y maneja la lógica global incluyendo la detección de inactividad del usuario.
 */
@Component({
    selector: 'app-root',
    imports: [RouterOutlet],
    templateUrl: './app.component.html',
    styleUrl: './app.component.css',
})
export class AppComponent implements OnInit {
    /**
     * @description Señal que indica si ha habido actividad reciente del usuario
     */
    private signalActivity = signal(true)

    /**
     * @description Tiempo de inactividad permitido antes de cerrar la sesión (5 minutos)
     */
    private idleTime: number = 5 * 60 * 1000

    /**
     * @description Referencia al temporizador para controlar la inactividad
     */
    private time: any

    /**
     * @description Servicio para manejar la autenticación y sesiones
     */
    private authService: AuthService = inject(AuthService)

    /**
     * @description Inyector para manejar efectos y señales
     */
    private inject: Injector = inject(Injector)

    /**
     * @description Servicio de utilidades para mostrar alertas y otras funcionalidades
     */
    private helperService: HelperService = inject(HelperService)

    /**
     * @description Router para navegar entre rutas de la aplicación
     */
    private router: Router = inject(Router)

    /**
     * @description Escuchador de eventos que detecta el movimiento del ratón
     * y actualiza la señal de actividad
     * @param _btn Evento del ratón (no utilizado)
     */
    @HostListener('mousemove', ['$event'])
    public onMouseMove(_btn: any): void {
        this.signalActivity.set(true)
    }

    /**
     * @description Método del ciclo de vida que inicializa la aplicación
     * Configura la detección de inactividad y las dependencias de Flowbite
     */
    public ngOnInit(): void {
        initFlowbite()
        this.checkInactivity()
    }

    /**
     * @description Configura la detección de inactividad del usuario para cerrar la sesión
     * después de un período de tiempo sin actividad
     *
     * El método crea un efecto reactivo que:
     * 1. Detecta cuando hay actividad del usuario y existe un token de sesión
     * 2. Reinicia cualquier temporizador existente
     * 3. Configura un nuevo temporizador que cierra la sesión después del tiempo de inactividad
     * 4. Actualiza la señal de actividad para indicar que el usuario está inactivo
     */
    private checkInactivity(): void {
        effect(
            () => {
                if (
                    this.signalActivity() &&
                    localStorage.getItem('providerToken')
                ) {
                    if (this.time) {
                        clearTimeout(this.time)
                    }

                    this.time = setTimeout(() => {
                        this.authService.logoutSession().subscribe({
                            complete: () => {
                                this.helperService.toastAlert({
                                    title: 'Sesion Expirada, Has estado inactivo por mucho tiempo',
                                    icon: 'warning',
                                    timer: 3500,
                                    timerProgressBar: true,
                                    position: 'top',
                                })
                            },
                            error: () => {
                                this.router.navigate(['/'])
                            },
                        })
                    }, this.idleTime)

                    untracked(() => {
                        this.signalActivity.set(false)
                    })
                }
            },
            { injector: this.inject },
        )
    }
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
