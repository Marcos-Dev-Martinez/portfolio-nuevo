---
titulo: Ejercicios de VLSM resueltos
buscador: Ejercicios de VLSM resueltos, con PDF
descripcion: {n} ejercicios de VLSM resueltos paso a paso, de fácil a difícil: redes locales, enlaces WAN, casos límite y clase B. Gratis y con PDF para imprimir.
entrada: {n} ejercicios, de fácil a difícil. Inténtalo en papel y abre la solución después: está cada paso y la tabla completa.
cambiado: 2027-01-01
---

## Para empezar

Redes locales y nada más. Ordena de mayor a menor, busca el bloque de cada una y ponlas seguidas.

:::vlsm Una academia | 192.168.20.0/24
Aula de informática | 60
Biblioteca | 25
Secretaría | 10
:::

:::vlsm Una tienda | 192.168.50.0/24
Cajas | 12
Almacén | 40
Oficina | 20
nota: No vienen ordenadas. Si empiezas por las Cajas, el Almacén ya no puede ir justo detrás: su red tiene que ser múltiplo de 64.
:::

:::vlsm Un taller de coches | 10.0.5.0/24
Recepción | 5
Wi-Fi de clientes | 100
Administración | 11
Taller | 18
nota: La red empieza por 10, pero lleva un /24. Lo que manda es el prefijo y no el primer número.
:::

:::vlsm Una clínica | 172.16.8.0/24
Consultas | 45
Servidores | 4
Laboratorio | 50
Recepción | 8
:::

:::vlsm Un hotel | 192.168.100.0/24
Restaurante | 12
Habitaciones | 110
Cocina | 3
Oficinas | 26
Recepción | 9
:::

## Con enlaces entre routers

Un enlace une dos routers, así que solo necesita dos direcciones. Siempre es un /30 y va al final.

:::vlsm Dos sedes | 192.168.5.0/24
Sede 1 | 80
Sede 2 | 40
Enlace R1–R2 | 2
:::

:::vlsm Tres sedes en fila | 10.20.30.0/24
Norte | 50
Centro | 55
Sur | 24
Enlace R1–R2 | 2
Enlace R2–R3 | 2
:::

:::vlsm Una biblioteca con archivo | 172.20.1.0/24
Mostrador | 6
Archivo | 18
Lectores | 75
Enlace R1–R2 | 2
:::

:::vlsm Media red | 192.168.40.0/25
Taller | 22
Aula | 28
Profesores | 12
Enlace R1–R2 | 2
nota: Un /25 son 128 direcciones y no 256. Acaba en 192.168.40.127.
:::

:::vlsm Cuatro routers en anillo | 10.1.1.0/24
Red de R1 | 20
Red de R2 | 45
Red de R3 | 11
Red de R4 | 35
Enlace R1–R2 | 2
Enlace R2–R3 | 2
Enlace R3–R4 | 2
Enlace R4–R1 | 2
:::

## En el límite

Aquí es donde más se falla. Suma siempre 2, por la red y el broadcast, antes de elegir el bloque.

:::vlsm Por uno | 192.168.7.0/24
Aula 1 | 30
Aula 2 | 31
Sala de reuniones | 14
Despacho | 15
nota: El Aula 2 tiene un equipo más que el Aula 1 y necesita el doble de sitio. Al Despacho le pasa lo mismo con la Sala de reuniones.
:::

:::vlsm El router también cuenta | 172.16.30.0/25
Impresoras | 6 | 5 impresoras y el router
Aula | 31 | 30 ordenadores y el router
Servidores | 7 | 6 servidores y el router
Profesores | 14 | 13 ordenadores y el router
nota: La puerta de enlace gasta una dirección de cada subred. Si en el Aula cuentas solo los ordenadores, te sale un /27 y te quedas corto.
:::

:::vlsm Una red llena | 192.168.60.0/24
Planta 1 | 62
Planta 2 | 30
Planta baja | 126
Sótano | 6
Ático | 14
Enlace R1–R2 | 2
Enlace R2–R3 | 2
:::

:::vlsm ¿Cabe todo? | 192.168.80.0/25
Tienda | 62
Almacén | 33
Oficina | 5
cabe: no
nota: Son 100 equipos en 128 direcciones y aun así no cabe. El Almacén necesita 35 y se lleva un bloque entero de 64. Con 30 equipos le bastaría uno de 32, y entonces sí.
:::

## Más de 254 equipos

El bloque ya no cabe en el último número y salta al tercero. Un /23 son dos números enteros del tercero, y un /22 son cuatro.

:::vlsm Tres edificios | 172.16.32.0/22
Edificio B | 200
Edificio A | 300
Edificio C | 100
:::

:::vlsm Un campus | 10.50.0.0/20
Residencia | 1000
Facultad | 500
Biblioteca | 250
Administración | 120
Enlace R1–R2 | 2
Enlace R2–R3 | 2
:::

:::vlsm Un instituto | 172.18.64.0/21
Aulas | 400
Servidores | 20
Wi-Fi de alumnos | 900
Profesores | 90
Enlace R1–R2 | 2
:::

:::vlsm En el límite, pero grande | 10.10.128.0/21
Cámaras | 254
Wi-Fi | 510
Teléfonos | 126
Ordenadores | 511
nota: La trampa es la misma que con 30 y 31. El Wi-Fi llena un /23 entero, y los Ordenadores, con uno más, necesitan un /22.
:::

## Para acabar

Dos con todo junto: redes grandes, redes pequeñas, casos límite y enlaces.

:::vlsm Un ayuntamiento | 172.30.16.0/21
Mercado | 13
Policía local | 130
Ayuntamiento | 600
Centro juvenil | 30
Biblioteca | 125
Polideportivo | 62
Enlace R1–R2 | 2
Enlace R2–R3 | 2
Enlace R3–R1 | 2
:::

:::vlsm Un torneo de videojuegos | 10.64.0.0/21
Taquilla | 7
Retransmisión | 60
Wi-Fi del público | 510
Jugadores | 1000
Servidores | 14
Organización | 45
Enlace R1–R2 | 2
Enlace R2–R3 | 2
:::
