// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * Componente que muestra un indicador de carga (loader) en la aplicación.
 * Se utiliza para informar al usuario que una operación está en proceso.
 */
import { Component, Input } from '@angular/core'

@Component({
    selector: 'app-loader',
    imports: [],
    templateUrl: './loader.component.html',
    styleUrl: './loader.component.css',
})
export class LoaderComponent {
    /**
     * Mensaje que se muestra junto al indicador de carga.
     * @default 'Cargando...'
     */
    @Input() message: string = 'Cargando...'
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
