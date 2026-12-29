---
titulo: Ejercicios de IPv6
corto: IPv6
orden: 30
proyecto: generador-ipv6
buscador: Ejercicios de IPv6: abreviar, expandir y subredes
descripcion: Ejercicios de IPv6 para practicar a abreviar y expandir direcciones, reconocer su tipo y calcular subredes, con pistas y solución explicada.
entrada: Abrevia direcciones, expándelas, di de qué tipo son y calcula subredes. Tienes pistas y la solución paso a paso.
---

## Cómo se abrevia una dirección IPv6

Con 2001:0DB8:0000:0000:0000:00FE:0000:9800:

1. **Quita los ceros de la izquierda** de cada grupo: 2001:DB8:0:0:0:FE:0:9800. El 9800 se queda igual, porque sus ceros están a la derecha.
2. **Cambia la racha más larga de ceros por «::»**, una sola vez: 2001:DB8::FE:0:9800.

Para expandirla se hace al revés. Se ven 5 grupos, así que «::» vale los 3 que faltan hasta 8, y después cada grupo se rellena hasta tener 4 cifras.

## Cómo se saca la subred número 20

De un /48 a un /64 hay 16 bits para subredes, así que salen 2^16 = 65.536. Van en el cuarto grupo.

1. La primera es la 0, así que la número 20 es la 19.
2. 19 en hexadecimal es 13.
3. Con el prefijo 2001:DB8:AAAA::/48, la respuesta es 2001:DB8:AAAA:13::/64.

El fallo más común es poner el 19 tal cual, sin pasarlo a hexadecimal.

## Los tipos que hay que reconocer

- **Global unicast:** empieza entre 2000 y 3FFF. Es la que sale a Internet.
- **Unique local:** empieza por FC o FD. Es como una IP privada.
- **Link-local:** empieza entre FE80 y FEBF, y solo vale dentro de su enlace.
- **Multicast:** empieza por FF. En IPv6 no hay broadcast.
