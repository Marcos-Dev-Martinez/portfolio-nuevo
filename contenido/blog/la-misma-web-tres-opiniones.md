---
titulo: La misma web, la misma IA y tres opiniones
tema: ia
fecha: 2027-01-01
para: Quien le pide opinión a una IA
resumen: Le pedí a la IA de Google que criticara esta web. Tres veces, y solo cambié lo que le contaba de mí.
encorto: si le dices a una IA que algo es tuyo, no cambia solo el tono: cambia lo que opina. Yo me quedo con lo que dice cuando no lo sabe.
buscador: Pedir opinión a una IA sin que te haga la pelota
descripcion: Le pedí a la IA de Google que criticara mi web tres veces, contándole cosas distintas de mí. Qué contestó, qué se inventó y con qué me quedé.
visual: opiniones
---

## El experimento

Cuando le enseño algo mío a una IA, normalmente empiezo como si fuera alguien cualquiera. Me quedo con lo que opina así y luego le digo que es mío, porque la respuesta cambia totalmente.

El 30 de diciembre lo probé con esta web y la IA de Google. La misma web, la misma noche y tres maneras de preguntar:

:::opiniones
Sin decirle de quién es | Portada interminable | Fue al grano. Me sacó fallos concretos y qué haría para arreglar cada uno.
Diciéndole que no me acababa de gustar | Cajón de sastre | Me dio la razón y se puso a buscar motivos. No era verdad: a mí me gusta.
Diciéndole que es mía | Una base brutal | Empezó con la enhorabuena. Las pegas eran casi las mismas, pero mucho más suaves.
:::

## También se inventa cosas

Lo que decía bien y lo que decía mal sonaba igual de seguro. Estas tres cosas no eran verdad, o no podía saberlas:

- Que el aviso de cookies salía arriba y tapaba mi nombre. Sale abajo, y lo dijo dos veces.
- Que el generador de IPv6 solo practica subredes de /48 a /64. También salen /52, /56 y /60.
- Que pusiera Wireshark y Windows Server entre lo que sé. No tiene ni idea de si los sé, solo de que quedan bien.

## Lo que sí me sirvió

Me quedé con lo que repetía, le contara lo que le contara. La portada iba muy cargada, las guías del cubo de Rubik ocupaban lo mismo que los generadores de redes y para enterarte de que busco prácticas había que bajar un montón. Ya está cambiado.

Lo mejor fue una idea. Mis generadores entrenaban las cuentas, pero no a encontrar averías, y eso es lo que toca en Packet Tracer y en unas prácticas. Al día siguiente ya estaba hecho: [un generador de averías](/generadores/averias/) en el que un equipo no llega a otro y tienes que averiguar por qué.

:::fallo
titulo: El fallo que no vio
fallo: en un portátil normal pulsabas un puerto de la portada y el proyecto cambiaba más abajo, fuera de la pantalla. Parecía que no pasaba nada.
arreglo: salió al probarla con Claude como si no la conociéramos de nada. Ahora el proyecto sale en el switch del centro, siempre a la vista.
:::

## Si quieres probarlo

1. **No digas que es tuyo.** Tampoco si te gusta o no: pregunta sin dar pistas.
2. **Pide el sitio exacto.** «Dime los tres fallos más importantes y dónde está cada uno».
3. **Abre un chat nuevo cada vez**, para que no influya lo que ha dicho antes.
4. **Compruébalo todo.** Si dice que algo tapa el título, ábrelo y mira si lo tapa.
5. **Quédate con lo que se repite.** Lo que solo dice una vez puede ser relleno.
