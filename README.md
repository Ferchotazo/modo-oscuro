# Modo Oscuro en Todas Partes

Extensión de Chrome (Manifest V3) que aplica un tema oscuro a cualquier sitio web.

## Funciones
- **Oscurece cualquier sitio**: invierte los colores de la página y vuelve a invertir imágenes, videos, canvas e iframes para que conserven sus colores reales.
- **Interruptor por sitio**: cada sitio puede tener su propia excepción, que tiene prioridad sobre el global.
- **Interruptor global**: enciende o apaga el modo oscuro en todos los sitios.
- **Atajos de teclado**:
  - `Alt+Shift+D`: activar/desactivar en este sitio
  - `Alt+Shift+G`: activar/desactivar en todos los sitios
  - "Activar en este sitio" y "Desactivar en este sitio" se pueden asignar en `chrome://extensions/shortcuts`
- **Brillo y contraste** ajustables.
- **Respeta los sitios que ya son oscuros** (detecta el color de fondo y no los invierte, salvo que fuerces el sitio).
- Insignia **OFF** en el ícono cuando el sitio actual no está oscurecido.
- La configuración se sincroniza entre tus dispositivos con `chrome.storage.sync`.

## Instalación (modo desarrollador)
1. Descomprimí el .zip.
2. Abrí `chrome://extensions`.
3. Activá **Modo de desarrollador** (arriba a la derecha).
4. Hacé clic en **Cargar descomprimida** y elegí la carpeta `modo-oscuro`.
5. Fijá el ícono de la luna en la barra de herramientas.

> Chrome no permite que las extensiones modifiquen páginas internas (`chrome://`, Chrome Web Store, etc.).

## Archivos
| Archivo | Qué hace |
|---|---|
| `manifest.json` | Permisos, content script, popup y atajos |
| `content.js` | Inyecta el CSS de modo oscuro en cada página al instante (`document_start`) para evitar el destello blanco |
| `background.js` | Atajos de teclado e insignia del ícono |
| `popup.html` / `popup.js` | Interfaz con los interruptores y controles |
| `shared.js` | Valores por defecto y lógica compartida |

## Publicar en Chrome Web Store
1. Creá una cuenta de desarrollador en https://chrome.google.com/webstore/devconsole (pago único).
2. Subí el .zip (con `manifest.json` en la raíz).
3. Completá la ficha: capturas de 1280×800, descripción y política de privacidad (esta extensión no recopila datos).
