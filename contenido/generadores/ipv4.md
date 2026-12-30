---
titulo: Ejercicios de IPv4 y subnetting
corto: IPv4
orden: 10
proyecto: generador-ipv4
buscador: Generador de ejercicios de IPv4 y subnetting
descripcion: Ejercicios de IPv4 al azar: máscara, red, broadcast, rango de equipos y subnetting. Se corrigen al momento y la solución explica cada paso.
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

## Qué es la casilla RFC 950

Es la norma antigua, que no dejaba usar ni la primera subred ni la última. Hoy se usan todas, pero hay clases y exámenes que todavía la piden. Si la marcas, los ejercicios restan esas dos.
