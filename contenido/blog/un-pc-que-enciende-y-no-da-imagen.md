---
titulo: Un PC que enciende y no da imagen
tema: equipos
fecha: 2027-01-08
para: Quien tiene un PC que enciende y se queda en negro
resumen: Con 14 años, un PC de clase encendía y no daba señal. Fui descartando, de lo fácil a lo difícil, hasta dar con un módulo de memoria sucio.
encorto: ve de lo fácil a lo difícil y cambia una sola cosa cada vez. En mi caso era un módulo de memoria sucio.
buscador: Mi PC enciende pero no da imagen: qué mirar
descripcion: Un PC de clase encendía y no daba señal. Qué fui descartando y en qué orden: la energía, la pila de la BIOS y la memoria, módulo a módulo.
borrador: sí
---

## Qué pasaba

Tenía 14 años y era un ordenador de clase, algo antiguo, con 8 GB de RAM. Encendía, pero al monitor no le llegaba señal.

Lo malo de este fallo es que no hay ningún error en pantalla que te dé una pista. Hay que ir descartando, y yo empecé por lo que menos cuesta.

## Qué fui probando

1. **Descargar la energía.** Con el equipo desenchufado, se mantiene pulsado el botón de encendido unos segundos para gastar la corriente que queda dentro. Seguía igual.
2. **Quitar la pila de la BIOS.** Sin ella, la BIOS vuelve a sus valores de fábrica. Es por si el problema era un ajuste. Tampoco.
3. **Probar la memoria, módulo a módulo.** Había dos y los probé por separado. Uno fallaba.

## Qué era

El módulo que fallaba estaba sucio. Lo limpié con un soplador de aire, lo encajé hasta oír el clic y el equipo arrancó.

## La UEFI que solo salía por un monitor

El otro caso fue más corto, y con mi propio PC. Con dos monitores conectados, la UEFI solo salía por el segundo. No había nada roto: la imagen estaba, pero no donde yo miraba. Quité un monitor y salió bien.

## Si te pasa a ti

1. **Empieza por fuera.** Mira el cable y la entrada elegida en el monitor. Si el equipo tiene tarjeta gráfica, el cable va a ella y no a la placa.
2. **Deja un solo monitor.** Así sabes dónde mirar.
3. **Antes de abrirlo, apaga, desenchufa y toca una parte metálica de la caja.** La electricidad estática puede estropear la memoria.
4. **Cambia una sola cosa cada vez.** Si cambias tres y arranca, no sabes cuál era.
5. **Prueba los módulos de uno en uno.** El manual de la placa dice en qué ranura va cuando solo pones uno.

:::practica Si lo tuyo es la red
texto: Aquí no hay que abrir nada. Un equipo no llega a otro y tienes que encontrar el motivo con ping e ipconfig.
enlace: Abrir el generador de averías | /generadores/averias/
:::
