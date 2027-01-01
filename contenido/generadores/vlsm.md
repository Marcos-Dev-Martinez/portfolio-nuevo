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

## Un VLSM más grande, resuelto paso a paso

Con la red 172.16.0.0/21 hay que dar sitio a las Aulas, con 500 equipos, a la Oficina, con 120, al Taller, con 60, a Dirección, con 12, y a un enlace entre dos routers.

1. **Aulas:** 500 + 2 = 502, un bloque de 512. Es un /23 y ocupa dos números del tercer octeto, el 0 y el 1.
2. **Oficina:** 120 + 2 = 122, un bloque de 128. Es un /25 y empieza donde acaban las Aulas, en 172.16.2.0.
3. **Taller:** 60 + 2 = 62, un bloque de 64. Es un /26 y empieza en 172.16.2.128.
4. **Dirección:** 12 + 2 = 14, un bloque de 16. Es un /28 y empieza en 172.16.2.192.
5. **Enlace:** 2 + 2 = 4. Es un /30 y empieza en 172.16.2.208.

:::tabla Reparto de la red 172.16.0.0/21
Subred | Red | Primer equipo | Último equipo | Broadcast
Aulas | 172.16.0.0/23 | 172.16.0.1 | 172.16.1.254 | 172.16.1.255
Oficina | 172.16.2.0/25 | 172.16.2.1 | 172.16.2.126 | 172.16.2.127
Taller | 172.16.2.128/26 | 172.16.2.129 | 172.16.2.190 | 172.16.2.191
Dirección | 172.16.2.192/28 | 172.16.2.193 | 172.16.2.206 | 172.16.2.207
Enlace | 172.16.2.208/30 | 172.16.2.209 | 172.16.2.210 | 172.16.2.211
:::

El /21 llega hasta 172.16.7.255, así que queda libre desde 172.16.2.212.

## Dónde se falla casi siempre

- **En el límite.** 31 equipos no caben en un bloque de 32, porque hacen falta 33 direcciones. Tienen que ir en uno de 64. El nivel «Trampas» va de eso.
- **En el orden.** Si pones primero una subred pequeña, la grande puede no empezar donde toca, porque cada red tiene que ser múltiplo de su tamaño.
- **Al pasar de 256.** Con más de 254 equipos, el bloque salta al tercer octeto. Un /23 ocupa dos números enteros de ese octeto.
