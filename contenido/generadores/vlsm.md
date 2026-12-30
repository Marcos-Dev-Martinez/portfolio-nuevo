---
titulo: Ejercicios de VLSM
corto: VLSM
orden: 20
proyecto: generador-vlsm
buscador: Generador de ejercicios de VLSM con solución
descripcion: Ejercicios de VLSM al azar en cinco niveles, de redes locales a clase B. Dibuja tu reparto, te dice por qué fallas y enseña la tabla completa.
entrada: Te da una red y varios departamentos. Repártela sin que sobre ni falte sitio y mira cómo se dibuja mientras escribes.
---

## Cómo se resuelve un VLSM

Con la red 192.168.1.0/24 hay que dar sitio a Ventas, con 50 equipos, al Taller, con 20, y a un enlace entre dos routers:

1. **Ordena de mayor a menor.** Primero Ventas, después el Taller y al final el enlace.
2. **Busca el bloque de cada uno.** A los equipos hay que sumarles 2, por la red y el broadcast. Ventas necesita 52, así que un bloque de 64: /26. El Taller necesita 22, un bloque de 32: /27. El enlace necesita 4: /30.
3. **Colócalos seguidos.** Ventas va del 0 al 63. El Taller empieza en el 64 y acaba en el 95. El enlace empieza en el 96 y acaba en el 99.

Quedan así: 192.168.1.0/26, 192.168.1.64/27 y 192.168.1.96/30.

## Dónde se falla casi siempre

- **En el límite.** 31 equipos no caben en un bloque de 32, porque hacen falta 33 direcciones. Tienen que ir en uno de 64. El nivel «Trampas» va de eso.
- **En el orden.** Si pones primero una subred pequeña, la grande puede no empezar donde toca, porque cada red tiene que ser múltiplo de su tamaño.
- **Al pasar de 256.** Con más de 254 equipos, el bloque salta al tercer octeto. Un /23 ocupa dos números enteros de ese octeto.
