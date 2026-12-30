---
titulo: Cómo aprendí IPv4 en una semana
tema: redes
fecha: 2026-12-29
para: Quien empieza de cero
resumen: Una dirección IP son 32 interruptores. Cuando entiendes por dónde se corta, lo demás son cuentas.
encorto: una dirección IP son 32 interruptores. Cuando entiendes por dónde se corta, lo demás son cuentas.
buscador: Cómo aprender IPv4 por tu cuenta en una semana
descripcion: Cómo aprendí IPv4 y subnetting en una semana, estudiando SMR: qué no entendía, lo más importante de la máscara y cómo practicar con ejercicios.
visual: bits 192.168.10.77/26
borrador: sí
---

## Lo que no entendía

[Marcos: qué se te atragantaba el primer día. Si es con una anécdota, mejor.]

## Lo más importante

La máscara dice hasta dónde llega la red. En 192.168.10.77/26, los 26 primeros bits son la red y los 6 que quedan son para los equipos. Con eso claro, son tres pasos:

1. **Saca el bloque.** Un /26 es 255.255.255.192, y 256 − 192 = 64. Las redes van de 64 en 64: 0, 64, 128 y 192.
2. **Mira dónde cae.** El 77 está entre 64 y 127. La red es 192.168.10.64 y el broadcast, 192.168.10.127.
3. **Cuenta los equipos.** Con 6 bits salen 64 direcciones. Quitas la red y el broadcast, y quedan 62.

## Lo que me salía mal

[Marcos: el fallo que más repetías y cómo dejaste de hacerlo. Es lo que más ayuda a quien está igual que tú.]

## Cómo practiqué

En clase teníamos dosieres con ejercicios y me parecían pocos, así que le pedí a Claude un generador para practicar más. Cada ejercicio sale al azar, así que nunca se acaban.

:::practica Te toca a ti
texto: Practica con el mismo generador que usé yo.
enlace: Abrir el generador de IPv4 | /generadores/ipv4/
:::
