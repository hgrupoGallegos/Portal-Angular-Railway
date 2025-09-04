// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

import { CanActivateFn, Router } from '@angular/router'
import { inject } from '@angular/core'

/**
 * @fileoverview Guard para rutas públicas del Portal de Proveedores.
 */

/**
 * @description Guard que protege rutas públicas y previene acceso a usuarios autenticados.
 * Este guard verifica si existe un token de proveedor en el almacenamiento local.
 * Si el token no existe, permite el acceso a la ruta pública (por ejemplo, login, registro).
 * Si el token existe (usuario ya autenticado), redirige al usuario a la página principal.
 *
 * @example
 * // Uso en definición de rutas:
 * {
 *   path: 'auth/login',
 *   component: LoginComponent,
 *   canActivate: [publicGuard]
 * }
 *
 * @returns {boolean | UrlTree} Verdadero si el usuario no está autenticado,
 * o un UrlTree para redirigir al home si ya está autenticado.
 */
export const publicGuard: CanActivateFn = (_route, _state) => {
    const providerToken = localStorage.getItem('providerToken')

    const router = inject(Router)

    if (!providerToken) {
        return true
    }

    return router.createUrlTree(['/'])
}

// Fernando Salazar Manzano - Desarrollador Web - SISTEMAS
