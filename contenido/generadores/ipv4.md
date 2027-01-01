---
titulo: Ejercicios de IPv4 y subnetting
corto: IPv4
orden: 10
proyecto: generador-ipv4
buscador: Generador de ejercicios de IPv4 y subnetting
descripcion: Ejercicios de IPv4 para SMR, ASIR y CCNA: máscara, red, broadcast, rango y subnetting. Salen al azar, se corrigen al momento y explican cada paso.
entrada: Cada ejercicio sale al azar. Lo resuelves, se corrige al momento y la solución explica cada paso con tus números.
---

## Cómo se saca la red de una IP

Con la dirección 192.168.10.77/26:

1. Un /26 en decimal es 255.255.255.192.
2. El tamaño del bloque es 256 − 192 = 64, así que las redes van de 64 en 64: 0, 64, 128 y 192.
3. El 77 cae entre 64 y 127. La red es 192.168.10.64 y el broadcast, 192.168.10.127.
4. El primer equipo es el siguiente a la red, 192.168.10.65, y el último es el anterior al broadcast, 192.168.10.126.
5. Quedan 6 bits de host: 2^6 − 2 = 62 equipos.

## Cómo se hace el subnetting

Tienes la red 172.16.0.0, que es de clase B, y necesitas 5 subredes:

1. Con 2 bits salen 4 subredes, que no llegan. Con 3 bits salen 8, así que hay que coger prestados 3.
2. La máscara pasa de /16 a /19, que es 255.255.224.0.
3. Quedan 13 bits de host: 2^13 = 8.192 direcciones por subred, y 8.190 se pueden usar.
4. El bloque es 256 − 224 = 32 en el tercer octeto. Las subredes empiezan en 172.16.0.0, 172.16.32.0, 172.16.64.0 y así hasta la octava.

## Tres ejercicios resueltos

### ¿Están en la misma red 192.168.5.120/25 y 192.168.5.130/25?

1. Un /25 es 255.255.255.128, así que el bloque es 256 − 128 = 128. Solo hay dos redes: la que empieza en 0 y la que empieza en 128.
2. El 120 cae en la primera, 192.168.5.0, y el 130 en la segunda, 192.168.5.128.
3. No están en la misma red, aunque los tres primeros números sean iguales. Para hablar necesitan un router.

### Saca la red, el broadcast y los equipos de 10.4.77.200/20

1. Un /20 es 255.255.240.0. El bloque es 256 − 240 = 16 y se cuenta en el tercer octeto: 0, 16, 32, 48, 64, 80…
2. El 77 cae entre 64 y 79. La red es 10.4.64.0 y el broadcast, 10.4.79.255.
3. Quedan 12 bits de host: 2^12 − 2 = 4.094 equipos, del 10.4.64.1 al 10.4.79.254.

### Divide 192.168.20.0/24 en subredes para 25 equipos

1. A los 25 equipos se les suman la red y el broadcast: 27 direcciones.
2. Con 4 bits de host salen 16, que no llegan. Con 5 salen 32, así que se dejan 5 bits de host.
3. De los 8 que había, 3 pasan a ser de subred. La máscara es /27 y salen 2^3 = 8 subredes, de 30 equipos cada una.
4. Empiezan en 0, 32, 64, 96, 128, 160, 192 y 224.

## Cuántos equipos caben en cada máscara

:::tabla Equipos que caben en cada máscara, de /24 a /30
Prefijo | Máscara | Direcciones | Equipos
/24 | 255.255.255.0 | 256 | 254
/25 | 255.255.255.128 | 128 | 126
/26 | 255.255.255.192 | 64 | 62
/27 | 255.255.255.224 | 32 | 30
/28 | 255.255.255.240 | 16 | 14
/29 | 255.255.255.248 | 8 | 6
/30 | 255.255.255.252 | 4 | 2
:::

Cada vez que la máscara crece un bit, el tamaño se parte por la mitad.

## Qué es la casilla RFC 950

Es la norma antigua, que no dejaba usar ni la primera subred ni la última. Hoy se usan todas, pero hay clases y exámenes que todavía la piden. Si la marcas, los ejercicios restan esas dos.
