---
titulo: Ejercicios de averías de red
corto: Averías
orden: 25
proyecto: generador-averias
buscador: Ejercicios de averías de red con solución
descripcion: Un PC no llega a otro y hay una sola cosa mal. Usa ping, ipconfig y los comandos de Cisco para encontrar la avería. Con pistas y solución explicada.
entrada: Un equipo no llega a otro y solo hay una cosa mal. Investiga con ping, ipconfig y los comandos de Cisco hasta dar con ella.
---

## Cómo se busca una avería

Se va de cerca a lejos, y donde deja de contestar está el problema:

1. **Un ping a otro equipo de tu red.** Si no contesta, mira la IP, la máscara y el puerto del switch.
2. **Un ping a la puerta de enlace.** Si los demás contestan y ella no, mira la máscara, y después el router.
3. **Un ping a un equipo de la otra red.** Si falla solo este, mira la puerta de enlace que tiene puesta cada uno de los dos.
4. **Un ping por nombre.** Si por IP va y por nombre no, es el DNS.

Y una pregunta que ahorra tiempo: ¿le pasa a uno o les pasa a todos? Si es a todos, no busques en los equipos.

## Un ejemplo

PC2 tiene la 192.168.10.25/24 y no llega a PC3, que está en otra red. La puerta de enlace de su red es la 192.168.10.1.

1. El ping a PC1, que está en su red, contesta.
2. El ping a la 192.168.10.1 también contesta. El router está bien y se ven.
3. El ping a PC3 dice «Host de destino inaccesible», y lo dice desde la propia IP de PC2. El paquete no ha llegado a salir.
4. Con «ipconfig» se ve que PC2 tiene como puerta de enlace la 192.168.10.11.

Ahí no hay ningún router. Era un 1 de más.

## Las averías que pueden salir

- **En los equipos:** la IP de otra red, la máscara mal, la puerta de enlace mal, el DNS mal o la misma IP en dos equipos.
- **En la red:** un puerto del router apagado, el router con otra IP o un puerto del switch en otra VLAN.
