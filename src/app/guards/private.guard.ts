// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

/**
 * @fileoverview Guard para rutas privadas del Portal de Proveedores.
 */
import { CanActivateFn, Router } from '@angular/router'
import { inject } from '@angular/core'

/**
 * @description Guard que protege rutas privadas y requiere autenticación.
 * Este guard verifica si existe un token de proveedor en el almacenamiento local.
 * Si el token existe, permite el acceso a la ruta protegida.
 * Si el token no existe, redirige al usuario a la página de inicio de sesión.
 *
 * @example
 * // Uso en definición de rutas:
 * {
 *   path: 'ruta-privada',
 *   component: ComponentePrivado,
 *   canActivate: [privateGuard]
 * }
 *
 * @returns {boolean | UrlTree} Verdadero si el usuario está autenticado,
 * o un UrlTree para redirigir al login si no lo está.
 */
export const privateGuard: CanActivateFn = (_route, _state) => {
    const providerToken = localStorage.getItem('providerToken')

    const router = inject(Router)

    if (!providerToken) {
        return router.createUrlTree(['/auth/login'])
    }

    return Boolean(providerToken)
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
