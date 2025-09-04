#!/bin/bash

# Fernando Salazar Manzano - Desarrollador Web - SISTEMAS

# Función para mostrar el uso del script
show_usage() {
    echo "Uso: $0 --os <mac|linux>"
    echo "El argumento --os es requerido"
    exit 1
}

# Verificar si no hay argumentos
if [ $# -eq 0 ]; then
    show_usage
fi

# Procesar los argumentos
while [[ $# -gt 0 ]]; do
    case $1 in
        --os)
            if [ -z "$2" ]; then
                echo "Error: El valor del sistema operativo es requerido"
                show_usage
            fi
            OS="$2"
            shift 2
            ;;
        *)
            echo "Argumento desconocido: $1"
            show_usage
            ;;
    esac
done

# Verificar si se proporcionó el OS
if [ -z "$OS" ]; then
    echo "Error: El argumento --os es requerido"
    show_usage
fi

# Ejecutar según el sistema operativo
case $OS in
    "mac")
        echo "Ejecutando en MacOS..."
        "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --user-data-dir="/tmp/chrome_dev_test" --disable-web-security
        ;;
    "linux")
        echo "Ejecutando en Linux..."
        google-chrome --user-data-dir="/tmp/chrome_dev_test" --disable-web-security
        ;;
    *)
        echo "Sistema operativo no válido. Use 'mac' o 'linux'"
        show_usage
        ;;
esac

# Fernando Salazar Manzano - Desarrollador Web - SISTEMAS